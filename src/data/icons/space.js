import { C, E, R, P, S, L, eyes, smile, item } from './shared.js';

const tint = '#e9e5ff';
const it = (id, es, en, body) => item(id, es, en, body, tint);

export const space = {
  id: 'space',
  color: '#8b6bff',
  soft: '#e9e5ff',
  back: ['#4c1d95', '#7c3aed', '#ec4899'],
  items: [
    it(
      'sun',
      'Sol',
      'Sun',
      `${C(50, 52, 22, '#ffd166')}
       ${Array.from({ length: 12 }, (_, i) => {
         const a = (i * Math.PI * 2) / 12;
         const x1 = 50 + Math.cos(a) * 27;
         const y1 = 52 + Math.sin(a) * 27;
         const x2 = 50 + Math.cos(a) * 38;
         const y2 = 52 + Math.sin(a) * 38;
         return L(x1.toFixed(1), y1.toFixed(1), x2.toFixed(1), y2.toFixed(1), '#ffb703', 4);
       }).join('')}
       ${eyes(42, 49, 8, 3)}${smile(50, 57, 14, '#b36b00', 6, 3)}${C(33, 47, 4, '#ffb703', 'opacity=".55"')}${C(67, 47, 4, '#ffb703', 'opacity=".55"')}`,
    ),
    it(
      'moon',
      'Luna',
      'Moon',
      `${P('M65 22c-18 3-28 21-21 37 6 14 21 20 34 15-25 12-50-9-47-34 2-12 12-20 24-21 4 0 7 1 10 3z', '#ffe07a')}
       ${C(70, 34, 3, '#fff3b0')}${C(79, 48, 2, '#fff3b0')}${C(30, 27, 2.5, '#fff')}${C(21, 57, 2, '#fff')}
       ${C(60, 27, 2.2, '#f0c94a', 'opacity=".7"')}${C(58, 20, 1.6, '#f0c94a', 'opacity=".7"')}`,
    ),
    it(
      'earth',
      'Planeta Tierra',
      'Earth',
      `${C(50, 51, 29, '#3fa7ff')}
       ${P('M27 42c7-4 11 2 17 0 5-2 5-8 12-8 5 0 8 4 15 3l-2 11c-6 3-10-2-15 1-4 3-3 8-9 9-6 1-8-5-15-3z', '#5cc8a1')}
       ${P('M42 71c4-5 10-4 13-8 3-4 9-5 13-2 2 2 0 8-4 11-7 5-16 5-22-1z', '#5cc8a1')}
       ${E(42, 36, 5, 9, '#fff', 'opacity=".3" transform="rotate(-30 42 36)"')}
       ${C(70, 25, 2.5, '#fff')}${C(25, 65, 2, '#fff')}`,
    ),
    it(
      'mars',
      'Planeta Marte',
      'Mars',
      `${C(50, 51, 29, '#ff6b5d')}${C(50, 51, 24, '#ff8a70', 'opacity=".4"')}
       ${E(40, 42, 7, 4, '#c9473c', 'opacity=".55"')}${E(61, 60, 8, 5, '#c9473c', 'opacity=".45"')}
       ${E(46, 68, 4, 2.5, '#c9473c', 'opacity=".5"')}
       ${E(39, 35, 4, 7, '#fff', 'opacity=".25" transform="rotate(-25 39 35)"')}
       ${C(74, 28, 2.5, '#fff')}${C(24, 33, 1.8, '#fff')}`,
    ),
    it(
      'saturn',
      'Saturno',
      'Saturn',
      `${E(50, 52, 22, 21, '#ffd166')}
       ${P('M18 57c0-7 17-12 34-12s34 5 34 12c0 6-13 9-27 9H38c-11 0-20-4-20-9z', 'none', 'stroke="#ff9f43" stroke-width="7" opacity=".9"')}
       ${P('M22 55c0-5 14-8 28-8s28 3 28 8c0 4-12 6-25 6H41c-10 0-19-3-19-6z', 'none', 'stroke="#ffd166" stroke-width="3"')}
       <ellipse cx="50" cy="52" rx="22" ry="21" fill="none" stroke="#e8a800" stroke-width="2" opacity=".7"/>
       ${E(39, 43, 5, 8, '#fff', 'opacity=".25" transform="rotate(-25 39 43)"')}`,
    ),
    it(
      'jupiter',
      'Júpiter',
      'Jupiter',
      `${C(50, 51, 29, '#f4c095')}
       ${P('M22 40q28 10 56 0v8q-28 10-56 0z', '#d98b6a', 'opacity=".65"')}
       ${P('M22 56q28 9 56 0v6q-28 9-56 0z', '#d98b6a', 'opacity=".55"')}
       ${E(62, 47, 8, 5, '#ff6b6b', 'opacity=".65"')}
       ${E(40, 34, 4, 7, '#fff', 'opacity=".22" transform="rotate(-25 40 34)"')}
       ${C(73, 27, 2.2, '#fff')}`,
    ),
    it(
      'star',
      'Estrella',
      'Star',
      `${P('M50 17l9 24 26 1-20 16 7 25-22-14-22 14 7-25-20-16 26-1z', '#ffe07a')}
       ${P('M50 29l5 15 16 1-13 10 4 15-12-9-12 9 4-15-13-10 16-1z', '#ffd166', 'opacity=".6"')}
       ${eyes(43, 52, 7, 2.5, '#8a6200')}${smile(50, 59, 10, '#8a6200', 4, 2.4)}
       ${C(29, 25, 2, '#fff')}${C(76, 38, 2.5, '#fff')}${C(20, 63, 1.8, '#fff')}`,
    ),
    it(
      'comet',
      'Cometa',
      'Comet',
      `${P('M74 19L42 54l13 13 35-33c8-8-7-24-16-15z', '#8fd8ff', 'opacity=".7"')}
       ${P('M69 27L34 59l9 9 33-32c5-5-3-14-7-9z', '#ffd166', 'opacity=".75"')}
       ${C(33, 66, 14, '#bfe8ff')}${C(29, 63, 5, '#fff', 'opacity=".6"')}
       ${C(78, 58, 2.5, '#fff')}${C(83, 40, 1.8, '#fff')}${C(16, 33, 2, '#fff')}`,
    ),
    it(
      'rocket',
      'Cohete espacial',
      'Space rocket',
      `${P('M50 10c15 13 19 31 16 51H34c-3-20 1-38 16-51z', '#f7f8fc')}
       ${P('M35 50L19 66l16 1z', '#ff5d8f')}${P('M65 50l16 16-16 1z', '#ff5d8f')}
       ${C(50, 38, 10, '#3fa7ff')}${C(50, 38, 6, '#bfe8ff')}
       ${P('M40 64h20l-10 17z', '#ffb703')}${P('M45 64h10l-5 11z', '#ff6b6b')}
       ${C(29, 22, 2.5, '#fff')}${C(72, 30, 2, '#fff')}`,
    ),
    it(
      'astronaut',
      'Astronauta',
      'Astronaut',
      `${E(50, 48, 22, 21, '#f7f8fc')}${E(50, 47, 17, 15, '#3b3b4f')}
       ${E(50, 47, 12, 10, '#bfe8ff')}${C(43, 45, 2.2, '#33272a')}${C(53, 45, 2.2, '#33272a')}
       ${smile(48, 50, 7, '#33272a', 3, 1.8)}
       ${R(31, 66, 38, 16, 7, '#e8eefc')}
       ${C(50, 74, 5, '#8b6bff')}${R(41, 78, 7, 10, 3, '#f7f8fc')}${R(54, 78, 7, 10, 3, '#f7f8fc')}
       ${S('M28 55l-13 8 M72 55l13 8', '#f7f8fc', 6)}
       ${C(15, 64, 4, '#ff8fb1')}${C(85, 64, 4, '#ff8fb1')}`,
    ),
    it(
      'ufo',
      'Ovni',
      'UFO',
      `${E(50, 53, 30, 12, '#9b8cff')}${E(50, 47, 17, 11, '#bfe8ff')}
       ${C(40, 47, 3, '#5cc8a1')}${C(60, 47, 3, '#ff8fb1')}
       ${C(26, 56, 3, '#ffd166')}${C(50, 57, 3, '#ffd166')}${C(74, 56, 3, '#ffd166')}
       ${P('M35 62l8 14 7-14 M65 62l-8 14-7-14', '#ffe07a', 'opacity=".35"')}
       ${C(20, 28, 2.2, '#fff')}${C(78, 35, 2.6, '#fff')}${C(62, 20, 1.8, '#fff')}`,
    ),
    it(
      'telescope',
      'Telescopio',
      'Telescope',
      `${P('M23 57L65 27l10 15-42 30z', '#5b4bb7')}
       ${E(71, 33, 9, 6, '#8fd8ff', 'transform="rotate(-35 71 33)"')}
       ${S('M43 68l-5 18 M54 66l7 20 M32 84h26', '#3b3b4f', 5)}
       ${S('M39 62l15 12', '#8b6bff', 3)}
       ${C(77, 57, 2.5, '#ffe07a')}${C(25, 28, 2, '#fff')}${C(65, 68, 1.8, '#fff')}`,
    ),
    it(
      'satellite',
      'Satélite',
      'Satellite',
      `${R(38, 42, 24, 22, 5, '#e8eefc')}${R(43, 47, 14, 12, 3, '#3fa7ff')}
       ${R(15, 45, 20, 16, 4, '#ffd166')}${R(65, 45, 20, 16, 4, '#ffd166')}
       ${S('M25 53h13 M62 53h13', '#ffb703', 3)}
       ${S('M50 42V27 M43 27h14', '#cfd6e6', 3)}${C(50, 24, 4, '#ff8fb1')}
       ${P('M50 64l-7 13h14z', '#9b8cff')}
       ${C(81, 24, 2.2, '#fff')}${C(19, 30, 1.8, '#fff')}`,
    ),
    it(
      'galaxy',
      'Galaxia',
      'Galaxy',
      `${P('M50 50c-17-1-30 8-33 23 12 6 26 1 31-10 6-13-3-25-17-27-15-2-27 8-30 21', 'none', 'stroke="#b9a7ff" stroke-width="10" stroke-linecap="round"')}
       ${P('M50 50c17 1 30-8 33-23-12-6-26-1-31 10-6 13 3 25 17 27 15 2 27-8 30-21', 'none', 'stroke="#ff8fb1" stroke-width="6" stroke-linecap="round" opacity=".75"')}
       ${C(50, 50, 11, '#fff3b0')}${C(50, 50, 6, '#ffd166')}
       ${C(23, 22, 2, '#fff')}${C(78, 71, 2.5, '#fff')}${C(73, 20, 1.8, '#fff')}${C(18, 74, 1.8, '#fff')}`,
    ),
    it(
      'meteor',
      'Meteoro',
      'Meteor',
      `${P('M76 18L48 52l8 8 28-34c5-6-3-14-8-8z', '#ff8a3d', 'opacity=".8"')}
       ${P('M71 28L42 57l7 7 29-29c4-4-3-11-7-7z', '#ffd166', 'opacity=".8"')}
       ${C(36, 63, 17, '#8b5a2b')}${C(31, 59, 5, '#b07a43')}${C(42, 69, 4, '#6b451f')}
       ${C(44, 56, 3, '#b07a43')}
       ${C(75, 64, 2, '#fff')}${C(23, 29, 2.5, '#fff')}${C(82, 43, 1.5, '#fff')}`,
    ),
    it(
      'neptune',
      'Neptuno',
      'Neptune',
      `${C(50, 51, 29, '#3b6dff')}${C(50, 51, 24, '#5c8cff', 'opacity=".45"')}
       ${P('M21 47q29 8 58 0v5q-29 8-58 0z', '#2a4fc4', 'opacity=".55"')}
       ${P('M24 61q26 6 52 0v4q-26 6-52 0z', '#2a4fc4', 'opacity=".45"')}
       ${E(41, 35, 4, 8, '#fff', 'opacity=".22" transform="rotate(-25 41 35)"')}
       ${C(72, 25, 2.5, '#fff')}${C(26, 68, 2, '#fff')}`,
    ),
    it(
      'space-station',
      'Estación espacial',
      'Space station',
      `${R(36, 40, 28, 21, 5, '#e8eefc')}${R(41, 44, 18, 13, 3, '#8fd8ff')}
       ${R(12, 46, 25, 10, 4, '#9b8cff')}${R(63, 46, 25, 10, 4, '#9b8cff')}
       ${S('M25 51h13 M62 51h13', '#ffe07a', 2)}
       ${R(38, 61, 24, 8, 3, '#cfd6e6')}${S('M50 61v15', '#cfd6e6', 3)}
       ${P('M50 76l-8 10h16z', '#9b8cff')}
       ${C(82, 27, 2.2, '#fff')}${C(18, 30, 1.8, '#fff')}`,
    ),
    it(
      'alien',
      'Alien',
      'Alien',
      `${E(50, 51, 24, 28, '#7ee787')}
       ${E(41, 47, 8, 11, '#2f3b2a')}${E(59, 47, 8, 11, '#2f3b2a')}
       ${C(41, 45, 2.8, '#fff')}${C(59, 45, 2.8, '#fff')}
       ${S('M42 63q8 6 16 0', '#2f3b2a', 2.5)}
       ${S('M40 27q-9-10-3-17 M60 27q9-10 3-17', '#7ee787', 3)}
       ${C(37, 10, 3.5, '#ff8fb1')}${C(63, 10, 3.5, '#ff8fb1')}
       ${C(30, 55, 3, '#4d9b39', 'opacity=".5"')}${C(70, 55, 3, '#4d9b39', 'opacity=".5"')}`,
    ),
  ],
};
