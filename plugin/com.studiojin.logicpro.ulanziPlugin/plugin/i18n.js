// Minimal Korean/English strings. Language comes from LOGICPRO_LANG (profile builder)
// or the host's launch argument (process.argv[4], e.g. "ko_KR" / "en").
const raw = process.env.LOGICPRO_LANG || process.argv[4] || 'en';
export const LANG = /^ko/i.test(raw) ? 'ko' : 'en';

const S = {
  // transport / buttons
  playStop: ['재생/정지', 'Play/Stop'], play: ['재생', 'Play'], stop: ['정지', 'Stop'], record: ['녹음', 'Record'],
  cycle: ['사이클', 'Cycle'], click: ['메트로놈', 'Metronome'], rewind: ['되감기', 'Rewind'], forward: ['빨리감기', 'Forward'],
  zoom: ['줌 모드', 'Zoom'], scrub: ['스크럽', 'Scrub'], toStart: ['처음으로', 'To Start'],
  undo: ['실행 취소', 'Undo'], redo: ['다시 실행', 'Redo'], save: ['저장', 'Save'],
  cut: ['오려두기', 'Cut'], copy: ['복사', 'Copy'], paste: ['붙여넣기', 'Paste'],
  mixer: ['믹서', 'Mixer'], editors: ['편집기', 'Editors'], inspector: ['인스펙터', 'Inspector'],
  smartControls: ['Smart Ctrl', 'Smart Ctrl'], browsers: ['브라우저', 'Browsers'], pianoRoll: ['피아노 롤', 'Piano Roll'],
  marker: ['마커 생성', 'Add Marker'], cycleSel: ['선택→사이클', 'Sel→Cycle'], pluginWindows: ['플러그인 창', 'Plug-ins'],
  // track
  mute: ['뮤트', 'Mute'], solo: ['솔로', 'Solo'], recArm: ['녹음 대기', 'Rec Arm'],
  prevTrack: ['이전 트랙', 'Prev Track'], nextTrack: ['다음 트랙', 'Next Track'],
  // synth
  bank: ['뱅크', 'Bank'], connectSynth: ['신스 연결', 'Link Synth'], prev8: ['이전 8개', 'Prev 8'], next8: ['다음 8개', 'Next 8'],
  synth: ['신스', 'Synth'], knob: ['노브', 'Knob'],
  // knobs
  jog: ['이동', 'Jog'], volume: ['볼륨', 'Volume'], pan: ['팬', 'Pan'], zoomH: ['가로 줌', 'Zoom H'], zoomV: ['세로 줌', 'Zoom V'],
  hintPlayStop: ['누르면 재생/정지', 'Press: play/stop'], hintMute: ['누르면 뮤트', 'Press: mute'],
  hintPan: ['왼쪽 ↔ 오른쪽', 'Left ↔ Right'], turnToLink: ['돌리면 연결', 'Turn to link'],
  selectSynthTrack: ['신스 트랙 선택', 'Select synth track'], hintNextBank: ['누르면 다음 뱅크', 'Press: next bank'],
  // info
  waiting: ['연결 대기', 'Waiting'], barsBeats: ['마디 · 박자', 'Bar · Beat'],
  // resources / profile
  transport: ['트랜스포트', 'Transport'], selectedTrack: ['선택 트랙', 'Track'], info: ['위치 · 트랙', 'Position'],
  pageRecMix: ['녹음 · 믹스', 'Record · Mix'], pageEdit: ['편집 · 창', 'Edit · Windows'], pageSynth: ['신스', 'Synth'],
  profileName: ['D200X용 Logic Pro', 'Logic Pro for D200X'],
  prevPage: ['이전 페이지', 'Previous Page'], nextPage: ['다음 페이지', 'Next Page'],
};

export function t(key) {
  const v = S[key];
  if (!v) return key;
  return LANG === 'ko' ? v[0] : v[1];
}
