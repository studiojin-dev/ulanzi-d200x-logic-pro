// One inspector for every action; the action UUID (from the URL) picks the option list.
// Strings: [en, ko, zh_CN, zh_TW, ja, de, es, pt]
const COLS = ['en', 'ko', 'zh_CN', 'zh_TW', 'ja', 'de', 'es', 'pt'];
function langCol() {
  const s = String($UD.language || Utils.getQueryParams('language') || navigator.language || 'en');
  let lang = 'en';
  if (/^zh[-_]?(tw|hk|mo|hant)/i.test(s)) lang = 'zh_TW';
  else if (/^zh/i.test(s)) lang = 'zh_CN';
  else if (['ko', 'ja', 'de', 'es', 'pt'].includes(s.slice(0, 2).toLowerCase())) lang = s.slice(0, 2).toLowerCase();
  return COLS.indexOf(lang);
}
const L = (arr) => arr[langCol()] || arr[0];

let OPTIONS = {};
const buildOptions = () => ({
  button: { key: 'btn', label: L(['Button', '버튼', '按钮', '按鈕', 'ボタン', 'Taste', 'Botón', 'Botão']), items: [
    ['playStop', L(['Play/Stop', '재생/정지', '播放/停止', '播放/停止', '再生/停止', 'Start/Stopp', 'Play/Stop', 'Play/Stop'])],
    ['play', L(['Play', '재생', '播放', '播放', '再生', 'Start', 'Reproducir', 'Reproduzir'])],
    ['stop', L(['Stop', '정지', '停止', '停止', '停止', 'Stopp', 'Detener', 'Parar'])],
    ['record', L(['Record', '녹음', '录音', '錄音', '録音', 'Aufnahme', 'Grabar', 'Gravar'])],
    ['cycle', L(['Cycle', '사이클', '循环', '循環', 'サイクル', 'Cycle', 'Ciclo', 'Ciclo'])],
    ['click', L(['Metronome', '메트로놈', '节拍器', '節拍器', 'メトロノーム', 'Metronom', 'Metrónomo', 'Metrônomo'])],
    ['rewind', L(['Rewind (press again to stop)', '되감기 (다시 누르면 정지)', '快退(再按停止)', '倒轉(再按停止)', '巻き戻し(もう一度押すと停止)', 'Rücklauf (erneut drücken = Stopp)', 'Rebobinar (pulsa otra vez para parar)', 'Retroceder (pressione de novo para parar)'])],
    ['forward', L(['Forward (press again to stop)', '빨리감기 (다시 누르면 정지)', '快进(再按停止)', '快轉(再按停止)', '早送り(もう一度押すと停止)', 'Vorlauf (erneut drücken = Stopp)', 'Avanzar (pulsa otra vez para parar)', 'Avançar (pressione de novo para parar)'])],
    ['zoom', L(['Zoom mode', '줌 모드', '缩放模式', '縮放模式', 'ズームモード', 'Zoom-Modus', 'Modo zoom', 'Modo zoom'])],
    ['scrub', L(['Scrub', '스크럽', '擦洗', '擦洗', 'スクラブ', 'Scrub', 'Scrub', 'Scrub'])] ],
    help: L(['The key lights up with Logic state (playing, recording, …).', 'Logic의 상태(재생 중, 녹음 중 등)에 따라 버튼 색이 바뀝니다.', '按键颜色随 Logic 状态(播放、录音等)变化。', '按鍵顏色隨 Logic 狀態(播放、錄音等)變化。', 'Logic の状態(再生中・録音中など)に応じてキーが点灯します。', 'Die Taste leuchtet je nach Logic-Status (Wiedergabe, Aufnahme …).', 'La tecla se ilumina según el estado de Logic (reproducción, grabación…).', 'A tecla acende conforme o estado do Logic (reprodução, gravação…).']) },
  track: { key: 'fn', label: L(['Track function', '트랙 기능', '音轨功能', '音軌功能', 'トラック機能', 'Spurfunktion', 'Función de pista', 'Função da faixa']), items: [
    ['mute', L(['Mute', '뮤트', '静音', '靜音', 'ミュート', 'Mute', 'Silencio', 'Mudo'])],
    ['solo', L(['Solo', '솔로', '独奏', '獨奏', 'ソロ', 'Solo', 'Solo', 'Solo'])],
    ['recArm', L(['Record arm', '녹음 대기', '录音准备', '錄音準備', '録音待機', 'Aufnahmebereit', 'Armar grabación', 'Armar gravação'])],
    ['prev', L(['Select previous track', '이전 트랙 선택', '选择上一轨', '選擇上一軌', '前のトラックを選択', 'Vorherige Spur wählen', 'Seleccionar pista anterior', 'Selecionar faixa anterior'])],
    ['next', L(['Select next track', '다음 트랙 선택', '选择下一轨', '選擇下一軌', '次のトラックを選択', 'Nächste Spur wählen', 'Seleccionar pista siguiente', 'Selecionar próxima faixa'])] ],
    help: L(['Acts on the track selected in Logic.', 'Logic에서 선택된 트랙에 적용됩니다.', '作用于 Logic 中所选的音轨。', '作用於 Logic 中所選的音軌。', 'Logic で選択中のトラックに作用します。', 'Wirkt auf die in Logic ausgewählte Spur.', 'Actúa sobre la pista seleccionada en Logic.', 'Atua na faixa selecionada no Logic.']) },
  info: { key: null, help: L(['Shows the playhead (bar.beat) and the selected track name.', '재생 위치(마디.박자)와 선택된 트랙 이름을 표시합니다.', '显示播放位置(小节.拍)和所选音轨名称。', '顯示播放位置(小節.拍)和所選音軌名稱。', '再生位置(小節.拍)と選択トラック名を表示します。', 'Zeigt Abspielposition (Takt.Schlag) und Namen der gewählten Spur.', 'Muestra la posición (compás.tiempo) y el nombre de la pista.', 'Mostra a posição (compasso.tempo) e o nome da faixa.']) },
  synthkey: { key: 'fn', label: L(['Synth function', '신스 기능', '合成器功能', '合成器功能', 'シンセ機能', 'Synth-Funktion', 'Función synth', 'Função synth']), items: [
    ['bank0', L(['Bank 1 (parameters 1–3)', '뱅크 1 (파라미터 1–3)', '库 1(参数 1–3)', '庫 1(參數 1–3)', 'バンク 1(パラメータ 1–3)', 'Bank 1 (Parameter 1–3)', 'Banco 1 (parámetros 1–3)', 'Banco 1 (parâmetros 1–3)'])],
    ['bank1', L(['Bank 2 (parameters 4–6)', '뱅크 2 (파라미터 4–6)', '库 2(参数 4–6)', '庫 2(參數 4–6)', 'バンク 2(パラメータ 4–6)', 'Bank 2 (Parameter 4–6)', 'Banco 2 (parámetros 4–6)', 'Banco 2 (parâmetros 4–6)'])],
    ['bank2', L(['Bank 3 (parameters 7–8)', '뱅크 3 (파라미터 7–8)', '库 3(参数 7–8)', '庫 3(參數 7–8)', 'バンク 3(パラメータ 7–8)', 'Bank 3 (Parameter 7–8)', 'Banco 3 (parámetros 7–8)', 'Banco 3 (parâmetros 7–8)'])],
    ['pagePrev', L(['Previous 8 parameters', '이전 파라미터 8개', '上 8 个参数', '上 8 個參數', '前の 8 パラメータ', 'Vorherige 8 Parameter', '8 parámetros anteriores', '8 parâmetros anteriores'])],
    ['pageNext', L(['Next 8 parameters', '다음 파라미터 8개', '下 8 个参数', '下 8 個參數', '次の 8 パラメータ', 'Nächste 8 Parameter', '8 parámetros siguientes', 'Próximos 8 parâmetros'])],
    ['reenter', L(['Re-link to the selected track instrument', '선택 트랙 악기에 다시 연결', '重新连接所选音轨的乐器', '重新連接所選音軌的樂器', '選択トラックの音源に再接続', 'Neu mit Instrument der Spur koppeln', 'Volver a vincular al instrumento de la pista', 'Revincular ao instrumento da faixa'])] ],
    help: L(['Controls the selected instrument track’s synth parameters, three per bank.', '선택된 소프트웨어 악기 트랙의 신스 파라미터를 노브 3개로 나눠 조절합니다.', '以每库 3 个旋钮控制所选乐器音轨的合成器参数。', '以每庫 3 個旋鈕控制所選樂器音軌的合成器參數。', '選択した音源トラックのシンセパラメータを、バンクごとに 3 つのノブで操作します。', 'Steuert die Synth-Parameter der gewählten Instrumentspur, drei pro Bank.', 'Controla los parámetros del synth de la pista seleccionada, tres por banco.', 'Controla os parâmetros do synth da faixa selecionada, três por banco.']) },
  knob: { key: 'fn', label: L(['Knob function', '노브 기능', '旋钮功能', '旋鈕功能', 'ノブ機能', 'Reglerfunktion', 'Función de la perilla', 'Função do botão']), items: [
    ['jog', L(['Jog playhead (press: play/stop)', '재생 위치 이동 (누르면 재생/정지)', '移动播放位置(按下:播放/停止)', '移動播放位置(按下:播放/停止)', '再生位置を移動(押す:再生/停止)', 'Abspielposition (Drücken: Start/Stopp)', 'Mover cursor (pulsar: play/stop)', 'Mover cursor (pressionar: play/stop)'])],
    ['volume', L(['Selected track volume (press: mute)', '선택 트랙 볼륨 (누르면 뮤트)', '所选音轨音量(按下:静音)', '所選音軌音量(按下:靜音)', '選択トラックの音量(押す:ミュート)', 'Lautstärke der Spur (Drücken: Mute)', 'Volumen de la pista (pulsar: silencio)', 'Volume da faixa (pressionar: mudo)'])],
    ['pan', L(['Selected track pan', '선택 트랙 팬', '所选音轨声相', '所選音軌聲像', '選択トラックのパン', 'Panorama der Spur', 'Pan de la pista', 'Pan da faixa'])],
    ['synth', L(['Synth parameter', '신스 파라미터', '合成器参数', '合成器參數', 'シンセパラメータ', 'Synth-Parameter', 'Parámetro del synth', 'Parâmetro do synth'])],
    ['zoomH', L(['Zoom horizontal', '가로 줌', '水平缩放', '水平縮放', '横ズーム', 'Horizontal zoomen', 'Zoom horizontal', 'Zoom horizontal'])],
    ['zoomV', L(['Zoom vertical', '세로 줌', '垂直缩放', '垂直縮放', '縦ズーム', 'Vertikal zoomen', 'Zoom vertical', 'Zoom vertical'])] ],
    help: L(['Press and turn for bigger steps.', '빨리 돌리려면 노브를 누른 채로 돌리세요.', '按住旋钮旋转可大幅调整。', '按住旋鈕旋轉可大幅調整。', 'ノブを押しながら回すと大きく変化します。', 'Gedrückt drehen für größere Schritte.', 'Pulsa y gira para pasos mayores.', 'Pressione e gire para passos maiores.']) },
});

let settings = {};
let loaded = false;
const kind = () => ($UD.uuid || '').split('.').pop();
const mainEl = document.getElementById('main');
const slotEl = document.getElementById('slot');

function build() {
  OPTIONS = buildOptions();
  document.querySelector('#row-slot .uspi-item-label').textContent =
    L(['Synth knob slot', '신스 노브 번호', '合成器旋钮位置', '合成器旋鈕位置', 'シンセノブ位置', 'Synth-Reglerplatz', 'Posición de perilla', 'Posição do botão']);
  [...slotEl.options].forEach((o, i) => { o.textContent = `${i + 1}`; });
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
