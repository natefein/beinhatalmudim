// The reader of page citations that the fetch script uses, so that one run can fetch the notes and the pages they cite.

import { describe, expect, it } from 'vitest';

import { amudimOf, guggenheimerPages, hebrewPages } from '../scripts/lib/commentaryCitations';

const refs = (pages: { book: string; amud: string }[]) => pages.map((p) => `${p.book} ${p.amud}`).sort();
const note = (text: string) => `words of the text<sup class="footnote-marker">1</sup><i class="footnote">${text}</i> more words`;

describe('pages that Guggenheimer cites', () => {
  it('reads a page of his own tractate, of another one, and several pages of one tractate', () => {
    expect(refs(guggenheimerPages(note('Babli 36a, <i>Menaḥot</i>52a.'), 'Pesachim'))).toEqual(['Menachot 52a', 'Pesachim 36a']);
    expect(refs(guggenheimerPages(note('Babli <i>Yoma</i> 25a, 69b, <i>Soṭah</i> 40a.'), 'Pesachim'))).toEqual(['Sotah 40a', 'Yoma 25a', 'Yoma 69b']);
  });
  it('reads a range over two pages, and the title in a link', () => {
    expect(refs(guggenheimerPages(note('Babli Zevaḥim 8b-9a; Berakhot 10a/b'), 'Pesachim'))).toEqual(['Berakhot 10a', 'Berakhot 10b', 'Zevachim 8b', 'Zevachim 9a']);
    expect(refs(guggenheimerPages(note('<a data-ref="Bava Kamma 41a" href="x">there</a>'), 'Pesachim'))).toEqual(['Bava Kamma 41a']);
  });
  it('leaves out a page that does not exist, and the words of the text before the first note', () => {
    expect(guggenheimerPages(note('Temurah 73a'), 'Pesachim')).toEqual([]);
    expect(guggenheimerPages('Yoma 25a without a note', 'Pesachim')).toEqual([]);
    // Shekalim has no Bavli, so a page without a tractate names nothing there (D-104).
    expect(refs(guggenheimerPages(note('Babli 5a, <i>Yoma</i> 25a. Babylonian Talmud 9b.'), null))).toEqual(['Yoma 25a']);
  });
});

describe('pages that the Hebrew commentaries cite', () => {
  it('reads a daf with its side, further pages, and a chapter in place of the tractate', () => {
    expect(refs(hebrewPages('בבלי שבת י״ד ע״ב, ט״ו ע״א'))).toEqual(['Shabbat 14b', 'Shabbat 15a']);
    expect(refs(hebrewPages('בפרק גיד הנשה דף ק"א'))).toEqual(['Chullin 101a', 'Chullin 101b']);
  });
});

it('knows the amudim of a tractate in order', () => {
  expect(amudimOf('Sukkah').slice(0, 3)).toEqual(['2a', '2b', '3a']);
});
