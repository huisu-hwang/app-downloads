import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { updatePage } from './update-page.mjs'

// 진짜 페이지로 본다 — 앱 칸을 고치다 링크·data-sha 를 잃으면 여기서 걸린다
const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const apk = (name, size, sha) => ({ name, size, digest: `sha256:${sha}`, browser_download_url: `https://github.com/o/r/releases/download/t/${name}` })
const first = {
  draft: false,
  published_at: '2030-01-01T00:00:00Z',
  assets: [
    apk('bye-for-now-9.0.0-arm64.apk', 35512295, 'b9'),
    apk('kids-guardian-parent-9.0.0-arm64.apk', 20459677, 'p9'),
    apk('kids-guardian-child-9.0.0-arm64.apk', 20127466, 'c9'),
    apk('card-notifier-9.0.0.apk', 803012, 'n9'),
    apk('meeting-recorder-9.0.0.apk', 900000, 'm9'),
    apk('intraoral-photo-9.0.0.apk', 900000, 'i9'),
  ],
}
const NOW = '2030-02-01T20:00:00Z' // 한국은 2월 2일

test('올라온 앱의 링크·판·날짜·크기·지문만 바꾸고, 다시 돌리면 그대로다', () => {
  const parentOnly = { draft: false, published_at: '2030-02-01T16:00:00Z', assets: [apk('kids-guardian-parent-9.1.0-arm64.apk', 21000000, 'p91')] }
  const { html, problems } = updatePage(page, [parentOnly, first], NOW)
  assert.deepEqual(problems, [])
  assert.match(html, /download\/t\/kids-guardian-parent-9\.1\.0-arm64\.apk">부모 앱 APK <span class="meta">안드로이드 · v9\.1\.0 · 2030-02-02 · 20MB</)
  assert.match(html, /data-sha="kids-guardian-parent">p91</)
  assert.match(html, /download\/t\/kids-guardian-child-9\.0\.0-arm64\.apk">아이 앱 APK <span class="meta">안드로이드 · v9\.0\.0 · 2030-01-01 · 19MB</)
  assert.match(html, /data-sha="card-notifier">n9</)
  assert.match(html, /data-sha="meeting-recorder">m9</)
  assert.match(html, /data-sha="intraoral-photo">i9</)
  assert.match(html, /v9\.0\.0 · 2030-01-01 · 0\.8MB</)
  assert.match(html, /마지막 갱신: 2030-02-02/)
  assert.equal(updatePage(html, [parentOnly, first], '2031-01-01T00:00:00Z').html, html)
})

test('초안은 무시하고, 칸이 없는 앱·설치 파일이 사라진 앱은 알린다', () => {
  const draft = { draft: true, published_at: null, assets: [apk('card-notifier-10.0.0.apk', 1, 'x')] }
  const unknown = { draft: false, published_at: '2030-01-02T00:00:00Z', assets: [apk('new-app-1.0.0.apk', 1, 'x')] }
  const { html, problems } = updatePage(page, [draft, unknown, { ...first, assets: first.assets.slice(1) }], NOW)
  assert.match(html, /data-sha="card-notifier">n9</)
  assert.deepEqual(problems.map((p) => p.split(':')[0]), ['new-app', 'bye-for-now'])
})
