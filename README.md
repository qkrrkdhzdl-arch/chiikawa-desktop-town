# 🐹 치이카와 도트마을 (Chiikawa Desktop Town)

내 맥북 화면 **아래에 상주하는 치이카와 도트 마을**.
쌓인 파일을 정리할 때마다 마을이 자라고, 주민이 늘고, 도감이 채워집니다.

- **웹 미리보기 (폰에서 바로)**: https://qkrrkdhzdl-arch.github.io/chiikawa-desktop-town/
- **맥북 화면 미리보기**: https://qkrrkdhzdl-arch.github.io/chiikawa-desktop-town/mac.html
- **폰 액자 미리보기**: https://qkrrkdhzdl-arch.github.io/chiikawa-desktop-town/phone.html
- **맥북 앱 내려받기 (.dmg)**: [Releases](https://github.com/qkrrkdhzdl-arch/chiikawa-desktop-town/releases/latest)

![맥북 아래 상주하는 마을](docs/shot-mac.png)

![폰 미리보기](docs/shot-phone.png)

| 도감 | 캐릭터 |
|---|---|
| ![도감](docs/shot-dex.png) | ![캐릭터](docs/shot-chars.png) |

## 무엇을 하나요

| | |
|---|---|
| 🖥 하단 상주 오버레이 | 투명 배경 · 프레임 없음 · 항상 위 · 화면 하단 전체 너비. 빈 하늘 영역은 클릭이 데스크톱으로 통과합니다. |
| 🧹 실제 폴더 청소 | `~/Downloads`, `~/Desktop`, `~/.Trash`를 읽어 종류별(글·음악·공연·그림)로 정리. **삭제는 휴지통 이동만** 하고, 휴지통 비우기는 확인 체크 후에만 실행합니다. |
| 🐹 치이카와 세계관 | 치이카와·하치와레·우사기·모몽가·쿠리만주·라꼬가 마을을 돌아다니며 빗자루질·간식·토벌 연습·말풍선("와~", "야하!", "훈와리~")을 합니다. |
| 🏘 건물 해금 | 치이카와의 작은 집 → 하치와레의 동굴 집 → 라면집 랑(郎) → 요로이상 가판대 → 토벌 학교·게시판 → 별사탕 성 |
| 📖 도감 · 🏅 업적 | 파일 종류별 발견 요소(쪽지·영수증·허밍 녹음·토벌 연습·정체불명 파일…)와 업적 12종 |

## 미리보기 링크

| | |
|---|---|
| 웹 미리보기 (폰/데스크톱) | https://qkrrkdhzdl-arch.github.io/chiikawa-desktop-town/ |
| 폰 액자 (390×844) | .../phone.html |
| 맥 화면 위 모습 | .../mac.html |
| 캐릭터 시트 | .../sheet.html |
| 미리 자란 마을 보기 | `?seed=60` 을 URL 뒤에 (예: `.../?seed=60`) |

## 실행

```bash
npm install
npm start          # 개발 실행
npm run dist       # macOS .dmg / .zip 빌드 (macOS에서)
```

빌드는 GitHub Actions(`macos-latest`)에서 자동으로 돌고, 결과물이 Releases에 올라갑니다.

### 처음 열 때 (서명 없는 개인 빌드)

macOS 게이트키퍼가 막으면 **오른쪽 클릭 → 열기**, 또는 한 번만:

```bash
xattr -dr com.apple.quarantine "/Applications/치이카와 도트마을.app"
```

### 조작

- 마을 **오른쪽 클릭** → 크기(220/300/380/460px) · 숨기기 · 초기화 · 종료
- **⌘⌥T** 표시/숨기기
- 주민·건물 클릭 → 대사 · 건물 설명
- 좌우로 끌면 마을이 스크롤됩니다

## 구조

```
src/index.html        화면 (Electron과 웹에서 동일하게 동작)
src/js/data.js        주민·건물·도감·업적 데이터
src/js/sprites.js     도트 캐릭터/아이콘
src/js/scene.js       마을 렌더링 (건물·소품·주민·파티클·카메라)
src/js/state.js       진행도 저장(localStorage)
src/js/ui.js          패널·말풍선·토스트
src/js/main.js        부팅·레이아웃·입력·루프
electron/main.js      투명 오버레이 창, 폴더 스캔, 휴지통 이동(IPC)
electron/preload.js   contextBridge
```

## 안전 원칙

1. 파일을 **영구 삭제하지 않습니다** (휴지통 이동이 기본, 휴지통 비우기만 예외 + 이중 확인).
2. 읽기/이동 대상은 `~/Downloads`, `~/Desktop`, `~/.Trash` **바로 아래 파일**로 제한합니다 (realpath 검사).
3. 자동 청소는 없습니다. 모든 정리는 사용자가 버튼을 누를 때만 일어납니다.
4. 웹 미리보기는 실제 파일에 접근하지 않고 예시 파일로만 동작합니다.

## 저작권

개인 팬 프로젝트입니다. 치이카와(ちいかわ) 캐릭터는 나가노(ナガノ)의 작품이며, 이 저장소는 비상업적 학습·취미 목적입니다.
폰트: [Galmuri11](https://github.com/quiple/galmuri) (SIL OFL 1.1).
