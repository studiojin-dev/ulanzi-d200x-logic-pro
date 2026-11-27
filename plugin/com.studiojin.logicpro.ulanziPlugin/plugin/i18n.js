// UI strings in 8 languages. Language comes from LOGICPRO_LANG (profile builder)
// or the host's launch argument (process.argv[4], e.g. "ko-KR", "zh_CN", "en").
export function normalizeLang(raw = '') {
  const s = String(raw);
  if (/^zh[-_]?(tw|hk|mo|hant)/i.test(s)) return 'zh_TW';
  if (/^zh/i.test(s)) return 'zh_CN';
  const base = s.slice(0, 2).toLowerCase();
  return ['ko', 'ja', 'de', 'es', 'pt'].includes(base) ? base : 'en';
}
export const LANG = normalizeLang(process.env.LOGICPRO_LANG || process.argv[4] || 'en');

// Columns: en, ko, zh_CN, zh_TW, ja, de, es, pt
const COLS = ['en', 'ko', 'zh_CN', 'zh_TW', 'ja', 'de', 'es', 'pt'];
const S = {
  // transport / buttons
  playStop: ['Play/Stop', '재생/정지', '播放/停止', '播放/停止', '再生/停止', 'Start/Stopp', 'Play/Stop', 'Play/Stop'],
  play: ['Play', '재생', '播放', '播放', '再生', 'Start', 'Reproducir', 'Reproduzir'],
  stop: ['Stop', '정지', '停止', '停止', '停止', 'Stopp', 'Detener', 'Parar'],
  record: ['Record', '녹음', '录音', '錄音', '録音', 'Aufnahme', 'Grabar', 'Gravar'],
  cycle: ['Cycle', '사이클', '循环', '循環', 'サイクル', 'Cycle', 'Ciclo', 'Ciclo'],
  click: ['Metronome', '메트로놈', '节拍器', '節拍器', 'メトロノーム', 'Metronom', 'Metrónomo', 'Metrônomo'],
  rewind: ['Rewind', '되감기', '快退', '倒轉', '巻き戻し', 'Rücklauf', 'Rebobinar', 'Retroceder'],
  forward: ['Forward', '빨리감기', '快进', '快轉', '早送り', 'Vorlauf', 'Avanzar', 'Avançar'],
  zoom: ['Zoom', '줌 모드', '缩放', '縮放', 'ズーム', 'Zoom', 'Zoom', 'Zoom'],
  scrub: ['Scrub', '스크럽', '擦洗', '擦洗', 'スクラブ', 'Scrub', 'Scrub', 'Scrub'],
  toStart: ['To Start', '처음으로', '回到开头', '回到開頭', '先頭へ', 'Zum Anfang', 'Al inicio', 'Ao início'],
  undo: ['Undo', '실행 취소', '撤销', '復原', '取り消す', 'Rückgängig', 'Deshacer', 'Desfazer'],
  redo: ['Redo', '다시 실행', '重做', '重做', 'やり直す', 'Wiederholen', 'Rehacer', 'Refazer'],
  save: ['Save', '저장', '保存', '儲存', '保存', 'Sichern', 'Guardar', 'Salvar'],
  cut: ['Cut', '오려두기', '剪切', '剪下', 'カット', 'Ausschneiden', 'Cortar', 'Recortar'],
  copy: ['Copy', '복사', '拷贝', '拷貝', 'コピー', 'Kopieren', 'Copiar', 'Copiar'],
  paste: ['Paste', '붙여넣기', '粘贴', '貼上', 'ペースト', 'Einsetzen', 'Pegar', 'Colar'],
  mixer: ['Mixer', '믹서', '调音台', '混音器', 'ミキサー', 'Mixer', 'Mezclador', 'Mixer'],
  editors: ['Editors', '편집기', '编辑器', '編輯器', 'エディタ', 'Editoren', 'Editores', 'Editores'],
  inspector: ['Inspector', '인스펙터', '检查器', '檢閱器', 'インスペクタ', 'Inspektor', 'Inspector', 'Inspetor'],
  smartControls: ['Smart Ctrl', 'Smart Ctrl', '智能控制', '智慧控制', 'Smart Ctrl', 'Smart Ctrl', 'Smart Ctrl', 'Smart Ctrl'],
  browsers: ['Browsers', '브라우저', '浏览器', '瀏覽器', 'ブラウザ', 'Browser', 'Navegador', 'Navegador'],
  pianoRoll: ['Piano Roll', '피아노 롤', '钢琴卷帘', '鋼琴捲軸', 'ピアノロール', 'Pianorolle', 'Piano Roll', 'Piano Roll'],
  marker: ['Add Marker', '마커 생성', '添加标记', '加入標記', 'マーカー作成', 'Marker +', 'Marcador +', 'Marcador +'],
  cycleSel: ['Sel→Cycle', '선택→사이클', '选区→循环', '選取→循環', '選択→サイクル', 'Auswahl→Cycle', 'Selec.→Ciclo', 'Seleç.→Ciclo'],
  pluginWindows: ['Plug-ins', '플러그인 창', '插件窗口', '外掛視窗', 'プラグイン', 'Plug-ins', 'Plug-ins', 'Plug-ins'],
  // track
  mute: ['Mute', '뮤트', '静音', '靜音', 'ミュート', 'Mute', 'Silencio', 'Mudo'],
  solo: ['Solo', '솔로', '独奏', '獨奏', 'ソロ', 'Solo', 'Solo', 'Solo'],
  recArm: ['Rec Arm', '녹음 대기', '录音准备', '錄音準備', '録音待機', 'Aufn.-Bereit', 'Armar grab.', 'Armar grav.'],
  prevTrack: ['Prev Track', '이전 트랙', '上一轨', '上一軌', '前のトラック', 'Spur zurück', 'Pista ant.', 'Faixa ant.'],
  nextTrack: ['Next Track', '다음 트랙', '下一轨', '下一軌', '次のトラック', 'Spur vor', 'Pista sig.', 'Próx. faixa'],
  // synth
  bank: ['Bank', '뱅크', '库', '庫', 'バンク', 'Bank', 'Banco', 'Banco'],
  connectSynth: ['Link Synth', '신스 연결', '连接合成器', '連接合成器', 'シンセ接続', 'Synth koppeln', 'Vincular synth', 'Vincular synth'],
  prev8: ['Prev 8', '이전 8개', '上8个', '上8個', '前の8個', '8 zurück', '8 ant.', '8 ant.'],
  next8: ['Next 8', '다음 8개', '下8个', '下8個', '次の8個', '8 vor', '8 sig.', '8 próx.'],
  synth: ['Synth', '신스', '合成器', '合成器', 'シンセ', 'Synth', 'Synth', 'Synth'],
  knob: ['Knob', '노브', '旋钮', '旋鈕', 'ノブ', 'Regler', 'Perilla', 'Botão'],
  // knobs
  jog: ['Jog', '이동', '定位', '定位', 'ジョグ', 'Jog', 'Jog', 'Jog'],
  volume: ['Volume', '볼륨', '音量', '音量', '音量', 'Lautstärke', 'Volumen', 'Volume'],
  pan: ['Pan', '팬', '声相', '聲像', 'パン', 'Pan', 'Pan', 'Pan'],
  zoomH: ['Zoom H', '가로 줌', '水平缩放', '水平縮放', '横ズーム', 'Zoom H', 'Zoom H', 'Zoom H'],
  zoomV: ['Zoom V', '세로 줌', '垂直缩放', '垂直縮放', '縦ズーム', 'Zoom V', 'Zoom V', 'Zoom V'],
  hintPlayStop: ['Press: play/stop', '누르면 재생/정지', '按下:播放/停止', '按下:播放/停止', '押す:再生/停止', 'Drücken: Start/Stopp', 'Pulsar: play/stop', 'Pressionar: play/stop'],
  hintMute: ['Press: mute', '누르면 뮤트', '按下:静音', '按下:靜音', '押す:ミュート', 'Drücken: Mute', 'Pulsar: silencio', 'Pressionar: mudo'],
  hintPan: ['Left ↔ Right', '왼쪽 ↔ 오른쪽', '左 ↔ 右', '左 ↔ 右', '左 ↔ 右', 'Links ↔ Rechts', 'Izq. ↔ Der.', 'Esq. ↔ Dir.'],
  turnToLink: ['Turn to link', '돌리면 연결', '旋转以连接', '旋轉以連接', '回して接続', 'Drehen: koppeln', 'Girar: vincular', 'Girar: vincular'],
  selectSynthTrack: ['Select synth track', '신스 트랙 선택', '选择合成器音轨', '選擇合成器音軌', 'シンセトラックを選択', 'Synth-Spur wählen', 'Elige pista synth', 'Escolha faixa synth'],
  hintNextBank: ['Press: next bank', '누르면 다음 뱅크', '按下:下一库', '按下:下一庫', '押す:次のバンク', 'Drücken: nächste Bank', 'Pulsar: sig. banco', 'Pressionar: próx. banco'],
  // info
  waiting: ['Waiting', '연결 대기', '等待连接', '等待連接', '接続待ち', 'Warte…', 'Esperando', 'Aguardando'],
  barsBeats: ['Bar · Beat', '마디 · 박자', '小节 · 拍', '小節 · 拍', '小節 · 拍', 'Takt · Schlag', 'Compás · Tiempo', 'Compasso · Tempo'],
  // resources / profile
  transport: ['Transport', '트랜스포트', '走带控制', '走帶控制', 'トランスポート', 'Transport', 'Transporte', 'Transporte'],
  selectedTrack: ['Track', '선택 트랙', '所选音轨', '所選音軌', '選択トラック', 'Spur', 'Pista', 'Faixa'],
  info: ['Position', '위치 · 트랙', '位置 · 音轨', '位置 · 音軌', '位置 · トラック', 'Position', 'Posición', 'Posição'],
  pageRecMix: ['Record · Mix', '녹음 · 믹스', '录音 · 混音', '錄音 · 混音', '録音 · ミックス', 'Aufnahme · Mix', 'Grabar · Mezcla', 'Gravar · Mixagem'],
  pageEdit: ['Edit · Windows', '편집 · 창', '编辑 · 窗口', '編輯 · 視窗', '編集 · ウインドウ', 'Bearbeiten · Fenster', 'Edición · Ventanas', 'Edição · Janelas'],
  pageSynth: ['Synth', '신스', '合成器', '合成器', 'シンセ', 'Synth', 'Synth', 'Synth'],
  profileName: ['Logic Pro for D200X', 'D200X용 Logic Pro', 'D200X 的 Logic Pro', 'D200X 的 Logic Pro', 'D200X用 Logic Pro', 'Logic Pro für D200X', 'Logic Pro para D200X', 'Logic Pro para D200X'],
  prevPage: ['Previous Page', '이전 페이지', '上一页', '上一頁', '前のページ', 'Vorherige Seite', 'Página anterior', 'Página anterior'],
  nextPage: ['Next Page', '다음 페이지', '下一页', '下一頁', '次のページ', 'Nächste Seite', 'Página siguiente', 'Próxima página'],
};

export function t(key) {
  const v = S[key];
  if (!v) return key;
  return v[COLS.indexOf(LANG)] || v[0];
}
