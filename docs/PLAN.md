# Ulanzi D200X × Logic Pro — 플러그인 + 프로필 계획

## 1. 조사 결과 (로컬 환경)

| 항목 | 확인 내용 |
|---|---|
| Ulanzi Studio | 3.4.16, 데이터 경로 `~/Library/Application Support/Ulanzi/UlanziDeck/` |
| Logic Pro | `/Applications/Logic Pro Creator Studio.app`, 13.0, bundle id `com.apple.mobilelogic` |
| 장치 | D200X (장치 UUID는 Ulanzi 설정에서 읽음), 기존 프로필 15개 모두 D200X용 — Logic Pro용 없음 |
| Node | v22 (플러그인은 Node/JS 타입, Studio가 실행) |

### D200X 레이아웃 (기존 FCP 프로필에서 역추적)
```
        col0   col1   col2   col3        col4
row0    0_0    1_0    2_0    3_0         4_0      ← 키
row1    0_1    1_1    2_1    3_1         4_1      ← 키
row2    0_2    1_2    2_2    [ 3_2  wide window ]  ← 키 3개 + 2칸 디스플레이
row3    0_3    1_3    (2_3)  (3_3)       (4_3)    ← 이전/다음 페이지 + 노브 3개
```
페이지당 일반 키 13개 + 와이드 창 1개 + 노브 3개(회전 L/R, 누르기, 누른 채 회전).

### 프로필 포맷 (`ProfilesV2/<uuid>.ulanziProfile/`)
- `manifest.json`: `App`(앱 경로 → 앱 전환 시 자동 전환), `Device`, `Name`, `Icon`, `Pages`
- `Profiles/<pageUuid>/manifest.json`: `Controllers[]` = `{Type: "Keypad"|"Encoder", Actions: {"x_y": {...}}}`
- 액션 참조: `Action`(액션 UUID), `ActionParam`(설정), `Plugin.UUID`, `ViewParam[{Icon, IconRel, Text}]`
- 내장 hotkey: `com.ulanzi.ulanzideck.system.hotkey`, 노브는 `knob_press / knob_rotate_left / knob_rotate_right / knob_hold_*`
- `ViewParam.Icon`은 절대경로, `IconRel`은 상대경로 → 생성 스크립트에서 둘 다 기록

### 플러그인 포맷 (`Plugins/com.<x>.ulanziPlugin/`)
- `manifest.json` (Type `JavaScript`, `CodePath`, `Actions[]` with `Controllers: ["Keypad"|"Encoder"]`, `Encoder.layout`)
- 메인 서비스 UUID는 점 4개 구간, 액션 UUID는 5개 이상
- `plugin-common-node` SDK(WebSocket, 이벤트: `run/keydown/keyup/dialdown/dialup/dialrotate/state/...`) — 설치된 플러그인에 포함되어 있어 그대로 재사용
- 공식 MIDI 플러그인이 `easymidi`로 MIDI 송수신 → 네이티브 모듈 동작 검증됨

## 2. 제어 방식 비교

| 방식 | 장점 | 단점 |
|---|---|---|
| A. 단축키만 (프로필만) | 플러그인 불필요, 바로 동작 | 상태 표시 없음(재생/녹음/트랙명), 키 커맨드 세트 의존 |
| **B. Mackie Control 에뮬레이션 플러그인** | 양방향 피드백: 재생·녹음·사이클·메트로놈 LED, 선택 트랙명·볼륨·팬 값, 타임코드/마디 표시. 노브가 V-Pot처럼 정밀 제어 | Logic에서 1회 Control Surface 설정 필요, 구현량 큼 |
| C. AppleScript/접근성 | — | Logic 스크립팅 거의 불가, 느리고 불안정 |

**추천: B + A 혼합.** 피드백이 의미 있는 기능(트랜스포트, 트랙 Mute/Solo/Rec, 볼륨/팬, 타임코드)은 플러그인(MCU)으로, 단순 창 토글(믹서/라이브러리 등)은 hotkey로.
플러그인이 필요한 이유는 "상태 피드백" 하나이며, 단축키만으로 충분하면 A만으로도 프로필은 완성 가능.

## 3. 플러그인 설계 — `com.kimjj.logicpro.ulanziPlugin`

- 메인 서비스: `com.ulanzi.ulanzistudio.logicpro`
- 플러그인이 가상 MIDI 포트 `Ulanzi Logic MCU` (In/Out) 생성 → Logic에서 Mackie Control로 등록
- MCU 상태 머신: LED 노트 상태, LCD SysEx(트랙명/값), 타임코드 CC 파싱 → 키 아이콘/텍스트 갱신

액션(초안):
| 액션 | 컨트롤 | MCU 동작 / 피드백 |
|---|---|---|
| Transport (Play/Stop/Rec/Cycle/RW/FF/Metronome) | Keypad | Note 송신, LED 상태로 아이콘 on/off |
| Track Toggle (Mute/Solo/Rec Arm/Select) | Keypad | 선택 트랙 기준, LED 반영 |
| Track Bank (이전/다음 트랙) | Keypad | Channel ◀▶, 트랙명 표시 |
| Display (와이드 3_2) | Keypad | 마디/박자 또는 SMPTE + 선택 트랙명 |
| Volume / Pan / Jog | Encoder | V-Pot·Fader·Jog 휠, 노브 화면에 값 표시, 누르기=리셋/모드 전환 |
| Marker / Undo / Zoom 등 | Keypad | MCU 버튼 또는 hotkey 폴백 |

## 4. 프로필 설계 — "D200X용 Logic Pro" (App 연결 → Logic 활성 시 자동 전환)

**Page 1 — Record/Mix**
```
0_0 Play/Stop   1_0 Record    2_0 Cycle     3_0 Metronome  4_0 Go to Start
0_1 Mute        1_1 Solo      2_1 Rec Arm   3_1 Undo       4_1 Redo
0_2 ◀ Track     1_2 Track ▶   2_2 Marker+   [3_2 마디·트랙명 디스플레이]
0_3 ◀Page       1_3 Page▶     2_3 Jog/Scrub 3_3 Volume     4_3 Pan
```
**Page 2 — Edit/Window**
```
Split at Playhead, Join, Quantize, Delete, Duplicate,
Mixer, Library, Inspector, Editors, Piano Roll, Smart Controls, Loops, Browsers
노브: 가로 줌 / 세로 줌 / 템포 or 스크롤
```
**Page 3 — Synth (초보자용)**
- 기반: Logic의 Smart Controls(모든 내장 악기에 쉬운 이름의 핵심 노브 약 8개가 미리 정해져 있음)
- 노브 3개 × 뱅크 3개. 노브를 누르면 다음 뱅크로 넘어가고, 노브 화면에 파라미터 이름과 값을 표시
- 키: 뱅크 1/2/3 직접 선택, Smart Controls 창 열기(B), 프리셋 이전/다음, "값 초기화"
- 와이드 창(3_2): 현재 뱅크 이름과 "이 노브는 무엇을 하는지" 한 줄 설명
- 기본 뱅크(악기마다 실제 이름은 다를 수 있음):
  - 뱅크 1 "음색 밝기": Cutoff(밝기), Resonance(날카로움), Drive(거칠기)
  - 뱅크 2 "소리 모양": Attack(시작 속도), Decay/Sustain(지속), Release(여운)
  - 뱅크 3 "움직임·공간": LFO/Vibrato(흔들림), Chorus(넓이), Reverb(공간감)
- 검증 필요(Spike): MCU의 Instrument 모드로 할지, 가상 MIDI CC를 Smart Controls 외부 할당(1회 Learn)으로 연결할지 Logic 13 실기에서 결정

(배치는 확정 전 조정 가능)

## 5. 단계

0. **Spike (가장 먼저)** — 최소 플러그인으로 가상 포트 생성 → Logic 13에 Mackie Control 등록 → Play 키 동작 + 재생 LED 피드백 확인. Logic 13(Creator Studio)에서 MCU가 정상 동작하는지 실기 검증. 실패 시 방식 A로 전환.
1. 플러그인 본체: MCU 프로토콜 모듈, 액션별 핸들러, 아이콘(SVG/PNG, 상태 on/off), Property Inspector(액션 설정 UI), 다국어(en/ko).
2. 단축키 검증: Logic의 Key Commands를 내보내/직접 확인해서 hotkey 매핑 확정(기억으로 쓰지 않음).
3. 프로필 생성 스크립트: 레이아웃 정의(JSON) → `ProfilesV2` 포맷 + 아이콘 생성.
4. 설치 스크립트: Ulanzi Studio 종료 → `Plugins/`, `ProfilesV2/` 백업 → 복사 → 재실행.
5. 실기 테스트 + 레이아웃 조정.

## 5-1. Spike 결과 (2026-11-27, `spike/mcu-probe.mjs`, 단독 Node 실행)

| 검증 항목 | 결과 |
|---|---|
| 가상 MIDI 포트 `Ulanzi Logic MCU` 생성 (easymidi) | ✅ |
| Logic 13 자동 인식 | ✅ 포트를 만들자마자 Logic이 MCU 쿼리(0x00)·버전(0x13)을 보내고, 응답하면 **수동 설정 없이** Mackie Control로 연결됨 |
| 트랜스포트 송신 (Play/Stop) | ✅ |
| LED 피드백 | ✅ play/stop/cycle/click/pan/inst 등 상태 수신 |
| LCD (트랙명/값) | ✅ 트랙 이름 7자씩 8개 (예: `Bass   Synth  Drums  Master`) |
| 위치 표시 | ✅ 마디·박자·틱 (`1 3 4 148`) |
| 신스 제어 (Instrument 모드) | ✅ Instrument → 트랙 V-Pot 누르기 → Alchemy의 8개 파라미터 이름+값(`Cutoff 100.00`, `Res`, `Detune`…). V-Pot 회전으로 값 변경(100.00 → 97.66 % → 100.00 복원) |

결론: **방식 B 확정.** 신스 페이지는 MCU Instrument 모드로 구현(별도 MIDI Learn 불필요). 8개 파라미터를 노브 3개 × 3뱅크(3+3+2)로 나누고, 노브 화면에 Logic이 보내는 실제 이름·값을 표시.
남은 확인: 같은 코드를 Ulanzi Studio 플러그인 안에서 실행(공식 MIDI 플러그인이 easymidi 네이티브 모듈을 쓰므로 가능성 높음).
참고: Logic이 컨트롤 서피스 설정에 Mackie Control 장치를 자동 추가함. 플러그인이 꺼지면 오프라인 상태로만 남음.

## 5-2. 구현 상태 (2026-11-27)

- 플러그인: `plugin/com.studiojin.logicpro.ulanziPlugin` (액션: button / track / info / synthkey / knob, 로그: 설치 폴더의 `logicpro.log`)
- 프로필: `scripts/build.mjs`가 `dist/profile/`에 생성. 3페이지(녹음·믹스 / 편집·창 / 신스), Logic 활성 시 자동 전환
- 설치: `scripts/install.sh` (Studio 종료 → `backup/<시각>/` 백업 → 복사 → 재실행), 제거: `scripts/install.sh --uninstall`
- 단축키는 Logic 13 메뉴에서 직접 읽은 값만 사용: X 믹서, E 편집기, I 인스펙터, Y Smart Controls, B 브라우저, ⌘4 피아노 롤, V 플러그인 창, ⌥' 마커, U 선택→사이클, ⌘Z/⇧⌘Z, ⌘X/C/V. Return(처음으로)은 실기로 확인
- 실기 확인 결과: RW/FF는 Stop까지 계속 이동(셔틀) → 다시 누르면 정지로 구현. ⌥+Rewind는 처음으로 가지 않음 → 단축키 Return 사용
- 와이드 창(3_2)은 플러그인을 넣을 수 없는 시스템 슬롯이라 기본 창 유지, 위치·트랙 정보는 2_2 키에 표시
- 확인 완료: 설치 후 Studio가 플러그인 실행, Logic 자동 연결, Logic 활성 시 프로필 자동 전환, 1페이지 키 13개·노브 3개가 설정값과 함께 등록됨
- 실기 확인(사용자): 1페이지 재생/정지 색 변화·정보 키(트랙명+위치), 3페이지 신스 노브 조작·뱅크 순환, 이름/값 안정 표시
- 신스 페이지 변경: 뱅크 키에 실제 파라미터 이름 표시(프리셋마다 다름, 순서대로 3·3·2). Alchemy 기준 MCU로 받는 파라미터는 Perform 노브 8개뿐(XY 패드·ADSR 제외), "다음 8개"는 효과 없어 녹음 대기·메트로놈으로 교체
- 노브 회전 중 Logic이 긴 이름/값을 옆 칸까지 덮어씀(~2초) → 이름은 2.6초 정지 후에만 갱신, 회전 중엔 돌린 노브 값만 갱신
- 미확인: 2페이지(편집·창) 단축키 키들

## 6. 사용자가 해야 할 1회 설정
- ~~Logic에서 Mackie Control 수동 추가~~ → Spike에서 자동 인식 확인, 불필요 (안 될 때만: 설정 ▸ 컨트롤 서피스 ▸ 설정에서 포트를 `Ulanzi Logic MCU`로 지정)
- (macOS가 요구할 경우) Ulanzi Studio 손쉬운 사용 권한 — hotkey용

## 7. 안전/롤백
- 설치 전 `~/Library/Application Support/Ulanzi/UlanziDeck/{Plugins,ProfilesV2}` 를 프로젝트 `backup/<날짜>/`에 복사
- 롤백: 추가한 플러그인 폴더와 프로필 폴더 두 개만 삭제 후 Studio 재실행
- 소스는 이 폴더(git init)에서 관리, 설치는 복사본

## 8. 확인 필요(결정 사항)
1. 제어 방식: B+A 혼합(추천) vs A 단축키만
2. 페이지 구성/키 배치 수정 여부
3. ~~Logic 키 커맨드 세트~~ → 확인됨: Logic 기본값 (사용자 변경 없음). Ulanzi Studio에는 Logic 관련 설정 없음, MIDI 플러그인만 설치
