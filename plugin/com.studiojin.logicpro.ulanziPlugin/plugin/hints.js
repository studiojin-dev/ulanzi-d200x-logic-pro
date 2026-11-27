// Beginner hints for synth parameter names Logic sends on the MCU LCD (7 chars max).
import { LANG } from './i18n.js';

// Columns: en, ko, zh_CN, zh_TW, ja, de, es, pt
const COLS = ['en', 'ko', 'zh_CN', 'zh_TW', 'ja', 'de', 'es', 'pt'];
const RULES = [
  [/cut|freq|bright/i, ['brightness', '밝기 (필터)', '亮度(滤波)', '亮度(濾波)', '明るさ', 'Helligkeit', 'brillo', 'brilho']],
  [/res|reso|peak|q$/i, ['sharpness', '날카로움', '尖锐度', '尖銳度', '鋭さ', 'Schärfe', 'agudeza', 'agudeza']],
  [/drive|dist|sat|crush|dirt|growl/i, ['grit', '거칠기', '粗糙度', '粗糙度', '歪み', 'Biss', 'aspereza', 'aspereza']],
  [/att|atk/i, ['fade-in speed', '시작 속도', '起音速度', '起音速度', '立ち上がり', 'Einschwingen', 'ataque', 'ataque']],
  [/dec/i, ['fall speed', '줄어드는 속도', '衰减速度', '衰減速度', '減衰', 'Abklingen', 'caída', 'queda']],
  [/sus/i, ['held level', '누를 때 크기', '持续电平', '持續電平', '持続レベル', 'Haltepegel', 'nivel sostenido', 'nível sustentado']],
  [/rel/i, ['tail after release', '뗀 뒤 여운', '释放余音', '釋放餘音', '離した後の余韻', 'Ausklingen', 'cola al soltar', 'cauda ao soltar']],
  [/env|amt|depth/i, ['amount', '변화 크기', '变化量', '變化量', '変化量', 'Stärke', 'cantidad', 'quantidade']],
  [/lfo|vib|wob|rate|speed|mod/i, ['wobble', '흔들림', '摇摆', '搖擺', '揺れ', 'Wabern', 'vaivén', 'oscilação']],
  [/det|unis|spread|width|wide/i, ['thickness', '두께·넓이', '厚度', '厚度', '厚み', 'Dichte', 'grosor', 'espessura']],
  [/cho|chor|ens/i, ['width', '넓게 퍼짐', '宽度', '寬度', '広がり', 'Breite', 'amplitud', 'largura']],
  [/rev|verb|space|room/i, ['room echo', '공간 울림', '空间感', '空間感', '残響', 'Raum', 'sala', 'ambiência']],
  [/del|echo/i, ['echo', '메아리', '回声', '回聲', 'エコー', 'Echo', 'eco', 'eco']],
  [/gate/i, ['chop', '끊김', '断续', '斷續', '刻み', 'Zerhacken', 'corte', 'corte']],
  [/glide|porta/i, ['glide', '음 미끄러짐', '滑音', '滑音', 'グライド', 'Gleiten', 'glide', 'glide']],
  [/pit|tune|semi|oct/i, ['pitch', '음높이', '音高', '音高', 'ピッチ', 'Tonhöhe', 'tono', 'afinação']],
  [/vol|level|gain|out/i, ['loudness', '크기', '响度', '響度', '音量', 'Lautheit', 'volumen', 'volume']],
  [/tone|color|timb|morph|char/i, ['tone', '음색', '音色', '音色', '音色', 'Klang', 'timbre', 'timbre']],
  [/sub|bass|low/i, ['low end', '저음', '低音', '低音', '低音', 'Bass', 'graves', 'graves']],
  [/noise|air/i, ['noise', '잡음·공기감', '噪声', '雜訊', 'ノイズ', 'Rauschen', 'ruido', 'ruído']],
  [/impact|punch|snap|click/i, ['punch', '타격감', '冲击感', '衝擊感', 'アタック感', 'Punch', 'pegada', 'punch']],
  [/mix|wet|dry/i, ['effect amount', '효과 양', '效果量', '效果量', 'エフェクト量', 'Effektanteil', 'cantidad de efecto', 'quantidade de efeito']],
];

export function hintFor(name) {
  if (!name) return '';
  const col = Math.max(0, COLS.indexOf(LANG));
  for (const [re, words] of RULES) if (re.test(name)) return words[col] || words[0];
  return '';
}
