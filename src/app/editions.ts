// Edition titles and licenses as /about lists them. The titles come from the data manifest and are never rewritten:
// the Hebrew and the English edition of one work are only joined where their titles agree.

import type { Edition } from '../core/types';

export const editionWithLicense = (e: Edition) => (e.license && e.license !== 'unknown' ? `${e.versionTitle} (${e.license})` : e.versionTitle);

const yearRanges = (s: string) => s.replace(/\b(\d{4})-(\d{4})\b/g, '$1–$2');

/** "X - A" and "X - B" become "X: A, and B"; "X, A by Y" and "X, B by Y" become "X, A, B by Y". */
export function joinedEditionTitle(a: Edition, b: Edition): string {
  const [x, y] = [a.versionTitle.split(' '), b.versionTitle.split(' ')];
  const shortest = Math.min(x.length, y.length);
  let head = 0;
  while (head < shortest && x[head] === y[head]) head++;
  let tail = 0;
  while (tail < shortest - head && x[x.length - 1 - tail] === y[y.length - 1 - tail]) tail++;
  if (head === x.length && head === y.length) return yearRanges(a.versionTitle);
  const own = (words: string[]) => words.slice(head, words.length - tail).join(' ');
  if (!head || !own(x) || !own(y)) return yearRanges(`${a.versionTitle}; ${b.versionTitle}`);
  const start = x.slice(0, head).join(' ');
  const end = tail ? ` ${x.slice(-tail).join(' ')}` : '';
  const joined = start.endsWith(' -') ? `${start.slice(0, -2)}: ${own(x)}, and ${own(y)}${end}` : `${start} ${own(x)}, ${own(y)}${end}`;
  return yearRanges(joined);
}

export const joinedLicense = (a: Edition, b: Edition) => (a.license === b.license ? a.license : `${a.license} / ${b.license}`);
