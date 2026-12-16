// Unit tests for the shared pure Sefaria text sanitizer (D-012, D-028).

import { describe, expect, it } from 'vitest';

import { cleanHebrewText, cleanText, inferLiveMishnahFlags, isBlank, isHadran, plainText, stripNikud } from '../src/lib/sanitizeSefariaText';

describe('sanitizeSefariaText', () => {
  it('removes footnote markers together with nested footnote bodies', () => {
    const raw =
      'The Rabbi said<sup class="footnote-marker">7</sup><i class="footnote">See <i>Rashi</i> and <a class="refLink" href="/x">Berakhot 2a</a> <small>note</small></i> that evening begins.';
    expect(cleanText(raw)).toBe('The Rabbi said that evening begins.');

    const star = 'Text<sup>*</sup><i class="footnote">Footnote text</i> continues.';
    expect(cleanText(star)).toBe('Text continues.');
  });

  it('deletes Vilna page overlay and Lieberman variant markers', () => {
    const raw = '<i data-overlay="Vilna Pages" data-value="1a"></i>מֵאֵימָתַי<i data-commentator="Variants" data-order="1"></i> קוֹרִין';
    expect(cleanText(raw)).toBe('מֵאֵימָתַי קוֹרִין');
  });

  it('repairs the Davidson repeated-opener typo "<strong>MISHNA:<strong>"', () => {
    expect(cleanText('<strong>MISHNA:<strong> From when does one recite <i>Shema</i>?')).toBe(
      '<strong>MISHNA:</strong> From when does one recite <i>Shema</i>?',
    );
  });

  it('escapes editorial angle brackets that are not HTML tags', () => {
    const raw = 'He taught <as it is written> in the verse & more';
    expect(cleanText(raw)).toBe('He taught &lt;as it is written&gt; in the verse &amp; more');
    expect(plainText(cleanText(raw))).toBe('He taught <as it is written> in the verse & more');
  });

  it('unwraps presentation wrappers while keeping allow-listed tags', () => {
    const raw = '<big><span class="x"><b>Bold</b></span></big> <small><u>plain</u></small><br><a href="/x"><em>em</em></a>';
    expect(cleanText(raw)).toBe('<b>Bold</b> plain<br><em>em</em>');
    expect(isBlank(cleanText('  <i> </i> <br> '))).toBe(true);
  });

  it('detects Hadran lines with or without nikud and tags', () => {
    expect(isHadran('<b>הֲדְרָן עֲלָךְ מֵאֵימָתַי</b>')).toBe(true);
    expect(isHadran('הדרן עלך יציאות השבת')).toBe(true);
    expect(isHadran('מֵאֵימָתַי קוֹרִין')).toBe(false);
    expect(stripNikud('הֲדְרָן עֲלָךְ')).toBe('הדרן עלך');
  });

  it('infers live Mishnah flags for Bavli using Hebrew and English markers', () => {
    const segs = [
      { he: '<b>מתני׳</b> יציאות השבת שתים', en: '<b>MISHNA:</b> The acts of carrying out on Shabbat are two' },
      { he: 'פשיט העני את ידו לפנים', en: 'If the poor person extended his hand inside' },
      { he: '<b>גמ׳</b> תנן התם', en: '<b>GEMARA:</b> We learned there' },
      { he: 'אמר רבה', en: 'Rabba said' },
      { he: '<b>הדרן עלך</b> יציאות השבת', en: null },
    ];
    expect(inferLiveMishnahFlags('bavli', segs)).toEqual([true, true, false, false, false]);

    // Also works when English has MISHNAH:/GEMARA: even without Hebrew מתני׳
    const enDriven = [
      { he: 'שורה ראשונה', en: 'MISHNAH: First line' },
      { he: 'שורה שניה', en: 'GEMARA: Second line' },
    ];
    expect(inferLiveMishnahFlags('bavli', enDriven)).toEqual([true, false]);
  });

  it('infers live Mishnah flags for Yerushalmi using משנה:..הלכה: markers', () => {
    const segs = [
      { he: '<b>מִשְׁנָה:</b> יְצִיאוֹת הַשַּׁבָּת', en: 'Mishnah: Carryings on Shabbat' },
      { he: 'הֶעָנִי עוֹמֵד בַּחוּץ', en: 'The poor man stands outside' },
      { he: '<b>הֲלָכָה:</b> תְּנֵינָן תַּמָּן', en: 'Halakhah: We learned there' },
      { he: 'אָמַר רַבִּי יוֹחָנָן', en: 'Rabbi Yochanan said' },
    ];
    expect(inferLiveMishnahFlags('yerushalmi', segs)).toEqual([true, true, false, false]);
  });

  it('cleanHebrewText unwraps <b> and <strong> while keeping <i>/<em>/<br> and stripping footnotes', () => {
    const raw =
      '<b>וְהָיָה אִם שָׁמֹעַ</b> <strong>וּלְעָבְדוֹ</strong><sup class="footnote-marker">1</sup><i class="footnote">note</i> <i>דבר אחר</i><br>זו תפלה';
    expect(cleanHebrewText(raw)).toBe('וְהָיָה אִם שָׁמֹעַ וּלְעָבְדוֹ <i>דבר אחר</i><br>זו תפלה');
    // English cleanText still preserves <b> and <strong>
    expect(cleanText('<strong>MISHNA:</strong> <b>Bold</b> text')).toBe('<strong>MISHNA:</strong> <b>Bold</b> text');
  });
});
