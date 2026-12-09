import { C, E, R, P, S, L, eyes, smile, item } from './shared.js';

const tint = '#f4edff';
const it = (id, es, en, body) => item(id, es, en, body, tint);

const shine = (x, y, rx = 5, ry = 9, rot = -25) =>
  E(x, y, rx, ry, '#fff', `opacity=".3" transform="rotate(${rot} ${x} ${y})"`);

export const shapes = {
  id: 'shapes',
  color: '#ff5d8f',
  soft: '#f4edff',
  back: ['#9d174d', '#db2777', '#8b5cf6'],
  items: [
    it(
      'circle-red',
      'Círculo rojo',
      'Red circle',
      `${C(50, 52, 30, '#ff4d5e')}${C(50, 52, 24, '#ff6b7a', 'opacity=".5"')}${shine(39, 39, 6, 10)}${C(72, 24, 3, '#ffe07a')}`,
    ),
    it(
      'square-blue',
      'Cuadrado azul',
      'Blue square',
      `${R(22, 24, 56, 56, 13, '#3fa7ff')}${R(28, 30, 44, 44, 9, '#6fc0ff', 'opacity=".45"')}${shine(38, 38, 5, 10)}${C(78, 70, 3, '#ffd166')}`,
    ),
    it(
      'triangle-green',
      'Triángulo verde',
      'Green triangle',
      `${P('M50 17l35 63H15z', '#4dbf78')}${P('M50 29l25 46H25z', '#7ee0a1', 'opacity=".45"')}${shine(43, 49, 4, 9, 18)}${C(24, 28, 3, '#ff8fb1')}`,
    ),
    it(
      'star-yellow',
      'Estrella amarilla',
      'Yellow star',
      `${P('M50 15l10 26 28 1-22 17 8 27-24-15-24 15 8-27-22-17 28-1z', '#ffcc33')}
       ${C(43, 49, 2.5, '#8a6200')}${C(57, 49, 2.5, '#8a6200')}${smile(50, 56, 9, '#8a6200', 3, 2)}`,
    ),
    it(
      'heart-pink',
      'Corazón rosa',
      'Pink heart',
      `${P('M50 81C20 61 16 40 29 30c9-7 18-2 21 7 3-9 12-14 21-7 13 10 9 31-21 51z', '#ff6b9d')}
       ${P('M50 72C28 56 26 41 34 35c6-4 12 0 16 8 4-8 10-12 16-8 8 6 6 21-16 37z', '#ff9fbd', 'opacity=".45"')}
       ${shine(34, 38, 4, 7)}`,
    ),
    it(
      'hexagon-purple',
      'Hexágono morado',
      'Purple hexagon',
      `${P('M50 17l28 17v34L50 85 22 68V34z', '#9b6bff')}
       ${P('M50 27l20 12v24L50 75 30 63V39z', '#b99bff', 'opacity=".45"')}
       ${shine(38, 38, 4, 8)}${C(74, 28, 2.5, '#ffe07a')}`,
    ),
    it(
      'diamond-cyan',
      'Rombo celeste',
      'Cyan diamond',
      `${P('M50 15l32 37-32 37-32-37z', '#2ecfd8')}
       ${P('M50 27l21 25-21 25-21-25z', '#7ee8ee', 'opacity=".45"')}
       ${shine(43, 40, 3, 7)}`,
    ),
    it(
      'oval-orange',
      'Óvalo naranja',
      'Orange oval',
      `${E(50, 52, 35, 24, '#ff9f1c')}${E(50, 52, 28, 18, '#ffb703', 'opacity=".5"')}${shine(38, 44, 5, 8, -10)}${C(75, 32, 3, '#5cc8a1')}`,
    ),
    it(
      'pentagon-lime',
      'Pentágono lima',
      'Lime pentagon',
      `${P('M50 15l33 24-13 39H30L17 39z', '#9acd32')}
       ${P('M50 26l24 18-9 28H35l-9-28z', '#c6e87a', 'opacity=".45"')}
       ${shine(40, 38, 4, 7)}`,
    ),
    it(
      'crescent-indigo',
      'Luna índigo',
      'Indigo crescent',
      `${P('M66 17c-22 4-34 29-22 48 8 13 23 17 35 12-30 16-60-8-53-39 4-16 23-25 40-21z', '#5b4bb7')}
       ${P('M61 29c-15 6-22 22-14 36-9-6-13-18-8-28 4-7 13-10 22-8z', '#9b8cff', 'opacity=".55"')}
       ${C(72, 32, 2.5, '#ffe07a')}${C(24, 69, 2, '#ffe07a')}`,
    ),
    it(
      'cross-red',
      'Cruz roja',
      'Red cross',
      `${P('M40 17h20v23h23v20H60v23H40V60H17V40h23z', '#ff4d5e')}
       ${P('M44 22h12v23h23v12H56v23H44V57H21V45h23z', '#ff8a94', 'opacity=".45"')}
       ${shine(40, 33, 3, 6)}`,
    ),
    it(
      'arrow-blue',
      'Flecha azul',
      'Blue arrow',
      `${P('M14 41h39V21l33 31-33 31V61H14z', '#3fa7ff')}
       ${P('M19 46h39V31l23 21-23 21V56H19z', '#8fd0ff', 'opacity=".45"')}
       ${shine(32, 46, 3, 6, -10)}`,
    ),
    it(
      'semicircle-teal',
      'Semicírculo turquesa',
      'Teal semicircle',
      `${P('M15 68a35 35 0 0 1 70 0z', '#2ec4b6')}
       ${P('M23 68a27 27 0 0 1 54 0z', '#7ee8dd', 'opacity=".5"')}
       ${R(15, 68, 70, 6, 3, '#ff9f1c')}
       ${C(34, 54, 2.5, '#fff', 'opacity=".7"')}${C(63, 50, 2, '#fff', 'opacity=".7"')}`,
    ),
    it(
      'ring-rainbow',
      'Anillo arcoíris',
      'Rainbow ring',
      `${C(50, 52, 31, 'none', 'stroke="#ff5d68" stroke-width="10"')}
       ${C(50, 52, 31, 'none', 'stroke="#ffb703" stroke-width="8" stroke-dasharray="22 8"')}
       ${C(50, 52, 31, 'none', 'stroke="#5cc8a1" stroke-width="5" stroke-dasharray="10 13"')}
       ${C(50, 52, 31, 'none', 'stroke="#3fa7ff" stroke-width="3" stroke-dasharray="5 8"')}
       ${C(50, 52, 17, '#fff', 'opacity=".45"')}`,
    ),
    it(
      'spiral-magenta',
      'Espiral magenta',
      'Magenta spiral',
      `${S('M50 52m0 0a4 4 0 0 1 4 4 8 8 0 0 1-8 8 12 12 0 0 1-12-12 16 16 0 0 1 16-16 20 20 0 0 1 20 20 24 24 0 0 1-24 24 28 28 0 0 1-28-28 32 32 0 0 1 32-32', '#e83e8c', 6)}
       ${C(50, 52, 5, '#ff8fb1')}${C(72, 26, 2.5, '#ffd166')}`,
    ),
    it(
      'rectangle-gold',
      'Rectángulo dorado',
      'Gold rectangle',
      `${R(17, 31, 66, 42, 10, '#ffc107')}${R(23, 37, 54, 30, 6, '#ffd95e', 'opacity=".55"')}${shine(35, 44, 5, 8, -15)}${C(77, 72, 3, '#5cc8a1')}`,
    ),
    it(
      'blob-coral',
      'Mancha coral',
      'Coral blob',
      `${P('M49 17c17-3 33 9 34 26 2 18-10 36-28 39-17 3-31-8-35-24-4-18 10-38 29-41z', '#ff7a59')}
       ${P('M53 27c11-1 21 7 21 18 1 11-7 21-18 23-11 2-20-5-22-15-2-12 7-25 19-26z', '#ffab91', 'opacity=".45"')}
       ${shine(39, 34, 4, 7)}`,
    ),
    it(
      'zigzag-violet',
      'Zigzag violeta',
      'Violet zigzag',
      `${P('M12 62l15-30 15 30 15-30 15 30 15-30 10 20-15 30-15-30-15 30-15-30-15 30z', '#8b5cf6')}
       ${P('M18 56l9-18 9 18 9-18 9 18 9-18 9 18 9-18 6 12-9 18-9-18-9 18-9-18-9 18-9-18-9 18z', '#c4b5fd', 'opacity=".4"')}
       ${C(80, 23, 2.5, '#ffd166')}`,
    ),
  ],
};
