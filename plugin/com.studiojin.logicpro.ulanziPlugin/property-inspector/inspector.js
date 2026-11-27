// One inspector for every action; the action UUID (from the URL) picks the option list.
const isKo = () => /^ko/i.test($UD.language || Utils.getQueryParams('language') || navigator.language || '');
const L = (ko, en) => (isKo() ? ko : en);
let OPTIONS = {};
const buildOptions = () => ({
  button: { key: 'btn', label: L('버튼','Button'), items: [
    ['playStop', L('재생/정지','Play/Stop')], ['play', L('재생','Play')], ['stop', L('정지','Stop')], ['record', L('녹음','Record')], ['cycle', L('사이클','Cycle')],
    ['click', L('메트로놈','Metronome')], ['rewind', L('되감기 (다시 누르면 정지)','Rewind (press again to stop)')], ['forward', L('빨리감기 (다시 누르면 정지)','Forward (press again to stop)')],
    ['zoom', L('줌 모드','Zoom mode')], ['scrub', L('스크럽','Scrub')] ],
    help: L('Logic의 상태(재생 중, 녹음 중 등)에 따라 버튼 색이 바뀝니다.','The key lights up with Logic state (playing, recording, …).') },
  track: { key: 'fn', label: L('트랙 기능','Track function'), items: [
    ['mute', L('뮤트','Mute')], ['solo', L('솔로','Solo')], ['recArm', L('녹음 대기','Record arm')], ['prev', L('이전 트랙 선택','Select previous track')], ['next', L('다음 트랙 선택','Select next track')] ],
    help: L('Logic에서 선택된 트랙에 적용됩니다.','Acts on the track selected in Logic.') },
  info: { key: null, help: L('재생 위치(마디.박자)와 선택된 트랙 이름을 표시합니다.','Shows the playhead (bar.beat) and the selected track name.') },
  synthkey: { key: 'fn', label: L('신스 기능','Synth function'), items: [
    ['bank0', L('뱅크 1 (파라미터 1–3)','Bank 1 (parameters 1–3)')], ['bank1', L('뱅크 2 (파라미터 4–6)','Bank 2 (parameters 4–6)')], ['bank2', L('뱅크 3 (파라미터 7–8)','Bank 3 (parameters 7–8)')],
    ['pagePrev', L('이전 파라미터 8개','Previous 8 parameters')], ['pageNext', L('다음 파라미터 8개','Next 8 parameters')], ['reenter', L('선택 트랙 악기에 다시 연결','Re-link to the selected track instrument')] ],
    help: L('선택된 소프트웨어 악기 트랙의 신스 파라미터를 노브 3개로 나눠 조절합니다.','Controls the selected instrument track’s synth parameters, three per bank.') },
  knob: { key: 'fn', label: L('노브 기능','Knob function'), items: [
    ['jog', L('재생 위치 이동 (누르면 재생/정지)','Jog playhead (press: play/stop)')], ['volume', L('선택 트랙 볼륨 (누르면 뮤트)','Selected track volume (press: mute)')],
    ['pan', L('선택 트랙 팬','Selected track pan')], ['synth', L('신스 파라미터','Synth parameter')], ['zoomH', L('가로 줌','Zoom horizontal')], ['zoomV', L('세로 줌','Zoom vertical')] ],
    help: L('빨리 돌리려면 노브를 누른 채로 돌리세요.','Press and turn for bigger steps.') },
});

let settings = {};
let loaded = false;
const kind = () => ($UD.uuid || '').split('.').pop();
const mainEl = document.getElementById('main');
const slotEl = document.getElementById('slot');

function build() {
  OPTIONS = buildOptions();
  document.querySelector('#row-slot .uspi-item-label').textContent = L('신스 노브 번호', 'Synth knob slot');
  [...slotEl.options].forEach((o, i) => { o.textContent = L(`${i + 1} (뱅크의 ${['첫','두','세'][i]} 번째)`, `${i + 1} (position in bank)`); });
  const o = OPTIONS[kind()] || OPTIONS.button;
  document.getElementById('help').textContent = o.help || '';
  document.getElementById('row-main').style.display = o.key ? '' : 'none';
  if (!o.key) return;
  document.getElementById('label-main').textContent = o.label;
  mainEl.innerHTML = o.items.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
}

function populate() {
  const o = OPTIONS[kind()] || OPTIONS.button;
  if (o.key && settings[o.key]) mainEl.value = settings[o.key];
  slotEl.value = String(settings.slot ?? 0);
  document.getElementById('row-slot').style.display = kind() === 'knob' && mainEl.value === 'synth' ? '' : 'none';
}

function save() {
  if (!loaded) return;
  const o = OPTIONS[kind()] || OPTIONS.button;
  if (o.key) settings[o.key] = mainEl.value;
  if (kind() === 'knob') settings.slot = Number(slotEl.value);
  $UD.setSettings(settings);
  populate();
}

$UD.connect();
$UD.onConnected(() => {
  build();
  const raw = Utils.getQueryParams('param');
  if (raw) { try { settings = JSON.parse(raw) || {}; loaded = true; } catch (e) { /* ignore */ } }
  populate();
  $UD.getSettings();
  setTimeout(() => { loaded = true; }, 600);
  document.querySelector('.udpi-wrapper').classList.remove('hidden');
});
$UD.onDidReceiveSettings((msg) => {
  const p = msg && (msg.param || msg.settings);
  if (p && Object.keys(p).length) settings = p;
  loaded = true;
  populate();
});
mainEl.addEventListener('change', save);
slotEl.addEventListener('change', save);
