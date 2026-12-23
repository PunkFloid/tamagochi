// Dárky na Štědrý den: 24. prosince v 17:30 se objeví dva dárky pod stromečkem a jeden v punčoše.
// Co v nich je, se rozhodne až při rozbalení, takže dítě nikdy nedostane nic, co už má.

import { xmasSeason } from './xmas.js';
import { ROOM } from './room.js';
import { forSale } from './clothes.js';

export const GIFTS = ['big', 'small', 'sock']; // dva pod stromečkem a jeden v punčoše

// Odkdy letošní (nebo právě skončené) dárky jsou.
const from = (year) => new Date(year, 11, 24, 17, 30);

// Když je čas, připraví dárky. Vrátí true, když se právě teď objevily.
export function arrive(data, now = new Date()) {
  const year = xmasSeason(now);
  if (year === null || now < from(year) || data.gifts?.year === year) return false;
  data.gifts = { year, opened: [] };
  return true;
}

// Dárky, které ještě čekají na rozbalení. Zůstanou, dokud je dítě neotevře.
export const waiting = (data) => (data.gifts ? GIFTS.filter((g) => !data.gifts.opened.includes(g)) : []);

// Co do dárků patří, od nejlepšího. Pod stromečkem je jedna věc do pokojíčku a jedno oblečení,
// v punčoše drobnost, která se do ní vejde.
const ROOM_GIFTS = ['aqua', 'post', 'rug-rainbow', 'bed-gold', 'wall-night', 'books', 'floor-tiles', 'rocket', 'map', 'wall-hearts'];
const WEAR_GIFTS = ['crown', 'dress', 'vest', 'sweater', 'party', 'beanie'];
const SOCK_GIFTS = ['sunglasses', 'glasses', 'flower', 'bandana', 'scarf', 'neckbow', 'brush', 'clock', 'mouse', 'balloons'];
export const MONEY = 100; // když už dítě všechno má

// Vrátí [kde, co]: ['room', id], ['wear', id], nebo ['money', částka].
export function content(data, gift, gender) {
  const wearable = forSale(gender);
  const owned = (id) => (ROOM[id] ? data.room.owned : data.wardrobe?.owned || []).includes(id);
  const all = [...ROOM_GIFTS, ...WEAR_GIFTS, ...SOCK_GIFTS, ...Object.keys(ROOM).filter((id) => ROOM[id].price), ...wearable];
  const first = { big: ROOM_GIFTS, small: WEAR_GIFTS, sock: SOCK_GIFTS }[gift];
  const id = [...first, ...all].find((x) => (ROOM[x] || wearable.includes(x)) && !owned(x));
  if (!id) return ['money', MONEY];
  return [ROOM[id] ? 'room' : 'wear', id];
}
