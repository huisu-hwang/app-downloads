// 릴리스에 올라온 가장 최근 설치 파일로 index.html 의 APK 링크·판·날짜·크기·SHA-256 을 맞춘다.
// 앱은 파일 이름 앞부분으로 찾는다(`card-notifier-1.0.9.apk` → card-notifier). 앱 칸의 글은 건드리지 않는다.
//   node .github/update-page.mjs <gh api --paginate --slurp 로 받은 릴리스 목록.json>
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const appId = (file) => file.match(/^(.+?)-\d/)?.[1] ?? file
const kstDay = (time) => new Date(new Date(time).getTime() + 9 * 3600e3).toISOString().slice(0, 10)
const mb = (bytes) => `${(bytes / 2 ** 20).toFixed(bytes < 10 * 2 ** 20 ? 1 : 0)}MB`

export function updatePage(html, releases, now) {
  const latest = new Map()
  // 쓰기 권한 토큰에는 아직 공개하지 않은 초안도 보인다
  const published = releases.filter((r) => !r.draft).sort((a, b) => a.published_at.localeCompare(b.published_at))
  for (const { published_at, assets } of published)
    for (const a of assets) if (a.name.endsWith('.apk')) latest.set(appId(a.name), { ...a, published_at })

  const links = new Set()
  const shas = new Set()
  let out = html.replace(
    /(<a [^>]*href=")[^"]*\/releases\/download\/[^"/]+\/([^"/]+\.apk)("[^>]*>[^<]*<span class="meta">)[^<]*/g,
    (all, before, file, middle) => {
      const id = appId(file)
      const apk = latest.get(id)
      links.add(id)
      if (!apk) return all
      const version = apk.name.match(/\d+(\.\d+)+/)?.[0]
      const meta = ['안드로이드', version && `v${version}`, kstDay(apk.published_at), mb(apk.size)].filter(Boolean).join(' · ')
      return `${before}${apk.browser_download_url}${middle}${meta}`
    },
  )
  out = out.replace(/(<code data-sha="([^"]+)">)[^<]*/g, (all, before, id) => {
    shas.add(id)
    return latest.has(id) ? before + latest.get(id).digest.replace('sha256:', '') : all
  })
  if (out !== html) out = out.replace(/(마지막 갱신: )[\d-]+/, (_, label) => label + kstDay(now))

  const problems = [
    ...[...latest.keys()].filter((id) => !links.has(id) || !shas.has(id)).map((id) => `${id}: 설치 파일은 올라왔는데 index.html 에 APK 링크나 data-sha 칸이 없다`),
    ...[...links].filter((id) => !latest.has(id)).map((id) => `${id}: 페이지에 링크가 있는데 릴리스에 설치 파일이 없다`),
  ]
  return { html: out, problems }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const page = new URL('../index.html', import.meta.url)
  const { html, problems } = updatePage(readFileSync(page, 'utf8'), JSON.parse(readFileSync(process.argv[2], 'utf8')).flat(), Date.now())
  writeFileSync(page, html)
  // 다른 앱은 반영하되 실행은 실패로 남겨 GitHub 이 메일로 알리게 한다
  for (const p of problems) console.log(`::error::${p}`)
  if (problems.length) process.exitCode = 1
}
