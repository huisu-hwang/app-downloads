# 앱 테스트 버전 받기

개발 중인 앱의 웹 접속 주소와 안드로이드 테스트 설치 파일(APK)을 모아 둔 공개 저장소입니다.

**다운로드 페이지: https://huisu-hwang.github.io/app-downloads/**

| 앱 | 웹 | 안드로이드 |
|---|---|---|
| 잠시만 안녕 (Bye For Now) | https://bye-for-now.vercel.app | 설치 파일 |
| 우리 아이 지킴이 (dev) | https://kids-guardian-dev.web.app | 부모·아이 앱 설치 파일 |
| 또렷 (brain-routine) | https://huisu-hwang.github.io/app-downloads/ttoryeot/ | 없음 |
| 하이클리닉 녹음 (meeting-recorder) | 하이클리닉 웹의 소모임 회의록에서 엽니다 | 설치 파일 |
| 하이클리닉 구내 사진 (intraoral-photo) | 하이클리닉 웹의 「구내 사진 촬영」과 같은 화면입니다 | 설치 파일 |

이 저장소에는 소스 코드가 없고, 빌드된 결과물만 있습니다. 설치 파일은 [Releases](https://github.com/huisu-hwang/app-downloads/releases)에 있습니다.

## 새 판 올리기

릴리스를 공개하면 1~2분 뒤 다운로드 페이지의 링크·판·날짜·크기·SHA-256 이 저절로 바뀝니다(`.github/workflows/update-page.yml`).

```bash
gh release create <앱>-v<판> <앱>-<판>.apk -R huisu-hwang/app-downloads
```

- 파일 이름은 앱 이름으로 시작합니다: `bye-for-now-`·`kids-guardian-parent-`·`kids-guardian-child-`·`card-notifier-`·`meeting-recorder-`·`intraoral-photo-`.
- 이미 공개한 릴리스에 파일만 더 올렸을 때는 저절로 돌지 않습니다. Actions 에서 「다운로드 페이지 갱신」을 직접 실행하세요.
- 새 앱은 `index.html` 에 앱 칸(APK 링크와 `data-sha`)을, `.github/update-page.test.mjs` 의 설치 파일 목록에 그 앱을 먼저 더해야 합니다. 칸이 없으면 실행이 실패하고 GitHub 이 메일로 알립니다.
