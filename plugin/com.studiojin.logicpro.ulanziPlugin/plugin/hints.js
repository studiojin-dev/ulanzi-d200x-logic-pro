// Beginner hints for synth parameter names Logic sends on the MCU LCD (7 chars max).
import { LANG } from './i18n.js';

const RULES = [
  [/cut|freq|bright/i, '밝기 (필터)', 'brightness'],
  [/res|reso|peak|q$/i, '날카로움', 'sharpness'],
  [/drive|dist|sat|crush|dirt|growl/i, '거칠기', 'grit'],
  [/att|atk/i, '시작 속도', 'fade-in speed'],
  [/dec/i, '줄어드는 속도', 'fall speed'],
  [/sus/i, '누를 때 크기', 'held level'],
  [/rel/i, '뗀 뒤 여운', 'tail after release'],
  [/env|amt|depth/i, '변화 크기', 'amount'],
  [/lfo|vib|wob|rate|speed|mod/i, '흔들림', 'wobble'],
  [/det|unis|spread|width|wide/i, '두께·넓이', 'thickness'],
  [/cho|chor|ens/i, '넓게 퍼짐', 'width'],
  [/rev|verb|space|room/i, '공간 울림', 'room echo'],
  [/del|echo/i, '메아리', 'echo'],
  [/gate/i, '끊김', 'chop'],
  [/glide|porta/i, '음 미끄러짐', 'glide'],
  [/pit|tune|semi|oct/i, '음높이', 'pitch'],
  [/vol|level|gain|out/i, '크기', 'loudness'],
  [/tone|color|timb|morph|char/i, '음색', 'tone'],
  [/sub|bass|low/i, '저음', 'low end'],
  [/noise|air/i, '잡음·공기감', 'noise'],
  [/impact|punch|snap|click/i, '타격감', 'punch'],
  [/mix|wet|dry/i, '효과 양', 'effect amount'],
];

export function hintFor(name) {
  if (!name) return '';
  for (const [re, ko, en] of RULES) if (re.test(name)) return LANG === 'ko' ? ko : en;
  return '';
}
