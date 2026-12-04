# Logic Pro control for Ulanzi D200X

[한국어](#한국어) · [English](#english)

Control Logic Pro from an Ulanzi D200X with **live feedback**: keys light up when Logic is playing or recording, show the selected track and playhead, and the three knobs drive volume, pan, zoom or **synth parameters with their real names**.

It works by emulating a Mackie Control surface over a virtual MIDI port. Logic Pro detects it automatically — no control-surface setup needed.

**Install from Ulanzi Studio Workshop / Ulanzi Studio Workshop에서 설치** · [English](#install) · [한국어](#설치)

> Unofficial project. Not affiliated with Apple, Ulanzi or LOUD Audio (Mackie).

---

## English

### Requirements
- macOS with **Ulanzi Studio 3.x** and an **Ulanzi D200X** (connected at least once)
- **Logic Pro** with Mackie Control support (built in)

Languages: English, 한국어, 简体中文, 繁體中文, 日本語, Deutsch, Español, Português (follows the macOS / Ulanzi Studio language).

Tested on: macOS 27, Ulanzi Studio 3.4.16, Logic Pro 13.0 (Creator Studio), Apple Silicon. Other versions are untested — reports welcome.

### Install

**Recommended: Ulanzi Studio Workshop.** Open Workshop in the Ulanzi Studio app, search for **Logic Pro**, and install the **Logic Pro for D200X** plugin. If it doesn't appear, refresh the Workshop list.

#### Manual installation from GitHub

1. Download `LogicPro-D200X-vX.Y.Z.zip` from the [latest release](https://github.com/studiojin-dev/ulanzi-d200x-logic-pro/releases/latest) and unzip it.
2. Right-click **Install.command** → **Open** (first time only, because the file is downloaded).
3. Ulanzi Studio restarts. Bring Logic Pro to the front — the D200X switches to **"Logic Pro for D200X"**.

If macOS still refuses to open it, run in Terminal from the unzipped folder:
```bash
xattr -dr com.apple.quarantine . && ./Install.command
```

Uninstall: run **Uninstall.command**.
Options (Terminal): `./scripts/install.sh --lang en|ko --logic "/Applications/Logic Pro.app" --device <UUID>`

### Pages
| Page | Keys | Knobs |
|---|---|---|
| 1 Record · Mix | Play/Stop, Record, To Start, Cycle, Metronome, Mute, Solo, Rec Arm, Undo, Save, Prev/Next Track, Position & Track | Jog, Volume, Pan |
| 2 Edit · Windows | Undo/Redo, Cut/Copy/Paste, Mixer, Editors, Inspector, Smart Controls, Browsers, Piano Roll, Add Marker, Selection → Cycle | Zoom H, Zoom V, Jog |
| 3 Synth | Bank 1/2/3 (shows parameter names), Rec Arm, Metronome, Prev/Next Track, Re-link Synth, Smart Controls, Play/Stop, Plug-in Windows, Record | Synth parameter ×3 |

The bottom-left keys are previous/next page; the wide window keeps Ulanzi's own display.

### Synth knobs
- Select a software-instrument track and open page 3. The knobs follow the **8 parameters Logic exposes for that instrument** (for Alchemy: the Perform knobs), split into banks of 3 · 3 · 2.
- Names come from the preset, so they differ per instrument and preset. A short hint (e.g. *brightness*, *echo*) is shown under known names.
- Press a knob to move to the next bank; press and turn for bigger steps.
- XY pads and envelope sliders outside those 8 parameters cannot be reached this way.

### Notes
- Rewind/Forward keep moving until Stop (Logic behaviour) — press again to stop.
- Hotkeys use Logic's default key commands.
- Log: `~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/com.studiojin.logicpro.ulanziPlugin/logicpro.log`

---

## 한국어

### 필요 환경
- macOS, **Ulanzi Studio 3.x**, **Ulanzi D200X** (한 번 이상 연결한 적이 있어야 함)
- Mackie Control을 지원하는 **Logic Pro** (기본 내장)

지원 언어: 영어, 한국어, 중국어 간체·번체, 일본어, 독일어, 스페인어, 포르투갈어 (macOS·Ulanzi Studio 언어를 따름).

테스트 환경: macOS 27, Ulanzi Studio 3.4.16, Logic Pro 13.0 (Creator Studio), Apple Silicon. 그 밖의 버전은 확인되지 않았습니다.

### 설치

**권장: Ulanzi Studio Workshop.** Ulanzi Studio 앱에서 Workshop을 열고 **Logic Pro**를 검색한 뒤 **Logic Pro for D200X** 플러그인을 설치하세요. 목록에 표시되지 않으면 Workshop을 새로고침하세요.

#### GitHub에서 수동 설치

1. [최신 릴리스](https://github.com/studiojin-dev/ulanzi-d200x-logic-pro/releases/latest)에서 `LogicPro-D200X-vX.Y.Z.zip`을 받아 압축을 풉니다.
2. **Install.command**를 우클릭 → **열기** (다운로드한 파일이라 처음 한 번만 필요).
3. Ulanzi Studio가 다시 시작됩니다. Logic Pro를 앞으로 가져오면 D200X가 **"D200X용 Logic Pro"** 프로필로 바뀝니다.

그래도 열리지 않으면 압축을 푼 폴더에서 터미널로 실행하세요:
```bash
xattr -dr com.apple.quarantine . && ./Install.command
```

제거: **Uninstall.command** 실행.
옵션(터미널): `./scripts/install.sh --lang ko|en --logic "/Applications/Logic Pro.app" --device <UUID>`

### 페이지
| 페이지 | 키 | 노브 |
|---|---|---|
| 1 녹음·믹스 | 재생/정지, 녹음, 처음으로, 사이클, 메트로놈, 뮤트, 솔로, 녹음 대기, 실행 취소, 저장, 이전/다음 트랙, 위치·트랙 | 이동, 볼륨, 팬 |
| 2 편집·창 | 실행 취소/다시 실행, 오려두기/복사/붙여넣기, 믹서, 편집기, 인스펙터, Smart Controls, 브라우저, 피아노 롤, 마커 생성, 선택→사이클 | 가로 줌, 세로 줌, 이동 |
| 3 신스 | 뱅크 1/2/3(파라미터 이름 표시), 녹음 대기, 메트로놈, 이전/다음 트랙, 신스 다시 연결, Smart Controls, 재생/정지, 플러그인 창, 녹음 | 신스 파라미터 ×3 |

### 신스 노브
- 소프트웨어 악기 트랙을 선택하고 3페이지를 열면, 그 악기가 Logic에 넘겨주는 **파라미터 8개**(Alchemy는 Perform 노브)를 3·3·2개씩 뱅크로 나눠 조절합니다.
- 이름은 프리셋마다 다릅니다. 아는 이름이면 아래에 "밝기", "메아리" 같은 설명을 붙입니다.
- 노브를 누르면 다음 뱅크, 누른 채 돌리면 크게 움직입니다.
- 8개에 포함되지 않은 XY 패드·엔벨로프는 이 방식으로 조절할 수 없습니다.

### 참고
- 되감기/빨리감기는 정지할 때까지 계속 움직입니다(Logic 동작). 다시 누르면 멈춥니다.
- 단축키는 Logic 기본 키 커맨드 기준입니다.

---

## Development
```bash
cd plugin/com.studiojin.logicpro.ulanziPlugin && npm install
```
- `scripts/install.sh` — build the profile for this Mac and install (backs up the previous version to `backup/`)
- `scripts/package.sh` — build the release zip into `dist/`
- `scripts/store-assets.mjs` — Ulanzi Workshop upload files (plugin zip, cover, banners) into `dist/store/`
- `plugin/…/plugin/mcu.js` — Mackie Control protocol; `app.js` — key/knob logic; `render.js` — icons
- `tests/` and `spike/` — live checks against a running Logic Pro (they open the same virtual port; quit Ulanzi Studio first)

## License
MIT — see [LICENSE](LICENSE). Bundled Ulanzi SDK files are Apache-2.0 — see [NOTICE](NOTICE).
