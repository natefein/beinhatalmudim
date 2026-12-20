// Static preview on the Home Screen (D-044, re-pointed in D-045): the Berakhot 30a:9 baraita on facing the Land of
// Israel, Jerusalem, the Temple and the Holy of Holies in prayer, beside its Yerushalmi, Tosefta and Midrash parallels,
// plus the amud's Shared Mishnah (30a:17 ↔ Yerushalmi 4:6:1). Bundled as data so `/` stays at zero network requests
// (D-031). Hebrew is copied from the editions the reader shows (public/data/bavli/30a.json — William Davidson;
// yerushalmi/4-5.json, 4-6.json — Guggenheimer; snippets/Tosefta_Berakhot_3.16.json; snippets/
// Shir_HaShirim_Rabbah_4.4.8.json — Midrash Rabbah TE), excerpted with "…" where verses or steps are left out.
// Counts and parallel ids are this amud's precomputed parallels (public/data/parallels/bavli-30a.json).

import type { ParallelCategory } from '../core/types';
import type { UiLang } from './i18n';

export type PreviewViewId = 'yerushalmi' | 'tosefta' | 'midrash' | 'mishnah';
export type PreviewLineId = 'baraita' | 'mishnah';

/** A run of Hebrew text; `diff` lists the views in which it is marked as differing. */
export interface PreviewRun {
  text: string;
  diff?: readonly PreviewViewId[];
}

export interface PreviewLine {
  id: PreviewLineId;
  /** e.g. "line 9" */
  lineLabel: Record<UiLang, string>;
  he: PreviewRun[];
  en: string;
}

export interface PreviewParallel {
  id: PreviewViewId;
  /** Which Bavli line this parallel belongs to. */
  line: PreviewLineId;
  category: ParallelCategory;
  glyph: string;
  pill: Record<UiLang, string>;
  heading: Record<UiLang, string>;
  /** Who attests this parallel (shown as "Source: …" in the companion pane). */
  source: Record<UiLang, string>;
  he: PreviewRun[];
  en: string;
  /** The real precomputed parallel id in public/data/parallels/bavli-30a.json. */
  parallelId: string;
  /** Reader URL opening the amud with this parallel selected. */
  readerPath: string;
}

const Y: PreviewViewId = 'yerushalmi';
const T: PreviewViewId = 'tosefta';
const M: PreviewViewId = 'midrash';
const ALL = [Y, T, M] as const;
const mark = (text: string, view: PreviewViewId): PreviewRun => ({ text, diff: [view] });

const readerPath = (span: number, parallelId: string, cat: ParallelCategory) =>
  `/bavli/berakhot/30a?span=${span}&parallel=${parallelId}&cat=${cat}`;

const SEFARIA_MESORAT: Record<UiLang, string> = { en: 'Sefaria links (Mesoret HaShas)', he: 'קישורי ספריא (מסורת הש״ס)' };

export const HOME_PREVIEW = {
  title: { en: 'Berakhot 30a', he: 'ברכות ל׳ ע״א' } as Record<UiLang, string>,
  sourceLabel: { en: 'Bavli · Berakhot 30a', he: 'בבלי · ברכות ל׳ ע״א' } as Record<UiLang, string>,
  lines: {
    baraita: {
      id: 'baraita',
      lineLabel: { en: 'line 9', he: 'שורה 9' },
      he: [
        { text: 'הָיָה עוֹמֵד בְּחוּץ לָאָרֶץ — ' },
        { text: 'יְכַוֵּין אֶת לִבּוֹ', diff: [Y, M] },
        { text: ' כְּנֶגֶד אֶרֶץ יִשְׂרָאֵל… הָיָה עוֹמֵד בְּאֶרֶץ יִשְׂרָאֵל — ' },
        { text: 'יְכַוֵּין אֶת לִבּוֹ', diff: [Y, M] },
        { text: ' כְּנֶגֶד יְרוּשָׁלַיִם… הָיָה עוֹמֵד בִּירוּשָׁלַיִם — ' },
        { text: 'יְכַוֵּין אֶת לִבּוֹ', diff: ALL },
        { text: ' כְּנֶגֶד ' },
        { text: 'בֵּית הַמִּקְדָּשׁ', diff: [Y] },
        { text: '… הָיָה עוֹמֵד ' },
        { text: 'בְּבֵית הַמִּקְדָּשׁ', diff: [Y, M] },
        { text: ' — ' },
        { text: 'יְכַוֵּין אֶת לִבּוֹ', diff: [Y, M] },
        { text: ' כְּנֶגֶד בֵּית קׇדְשֵׁי הַקֳּדָשִׁים… ' },
        { text: 'הָיָה עוֹמֵד בְּבֵית קׇדְשֵׁי הַקֳּדָשִׁים — יְכַוֵּין אֶת לִבּוֹ כְּנֶגֶד בֵּית הַכַּפּוֹרֶת', diff: ALL },
        { text: '… נִמְצְאוּ כׇּל יִשְׂרָאֵל ' },
        { text: 'מְכַוְּונִין אֶת לִבָּם', diff: ALL },
        { text: ' לְמָקוֹם אֶחָד.' },
      ],
      en: 'One who was standing in the Diaspora should focus his heart toward Eretz Yisrael… One standing in Eretz Yisrael should focus his heart toward Jerusalem… One standing in Jerusalem should focus his heart toward the Temple… One standing in the Temple should focus his heart toward the Holy of Holies… One standing in the Holy of Holies should focus his heart toward the seat of the ark-cover… Consequently, all of Israel focus their hearts toward one place.',
    },
    mishnah: {
      id: 'mishnah',
      lineLabel: { en: 'line 17', he: 'שורה 17' },
      he: [
        { text: 'מַתְנִי׳ רַבִּי אֶלְעָזָר בֶּן עֲזַרְיָה אוֹמֵר: אֵין תְּפִלַּת הַמּוּסָפִין אֶלָּא בְּחֶבֶר עִיר. וַחֲכָמִים אוֹמְרִים: בְּחֶבֶר עִיר וְשֶׁלֹּא בְּחֶבֶר עִיר. רַבִּי יְהוּדָה אוֹמֵר מִשְּׁמוֹ: כׇּל מָקוֹם שֶׁיֵּשׁ ' },
        mark('שָׁם', 'mishnah'),
        { text: ' חֶבֶר עִיר — ' },
        mark('יָחִיד', 'mishnah'),
        { text: ' פָּטוּר מִתְּפִלַּת הַמּוּסָפִין.' },
      ],
      en: 'MISHNA: Rabbi Elazar ben Azarya says: The additional prayer is recited only in a city where there is a ḥever ir. The Rabbis say: With a ḥever ir or without a ḥever ir. Rabbi Yehuda says in his name: Any place where there is a ḥever ir, an individual is exempt from the additional prayer.',
    },
  } as Record<PreviewLineId, PreviewLine>,
  parallels: [
    {
      id: 'yerushalmi',
      line: 'baraita',
      category: 'direct-talmud',
      glyph: 'י',
      pill: { en: 'Yerushalmi 4:5', he: 'ירושלמי ד׳:ה׳' },
      heading: { en: 'Talmud · Yerushalmi Berakhot 4:5:4–5', he: 'תלמוד · ירושלמי ברכות ד׳:ה׳:ד׳–ה׳' },
      source: { en: 'Yefeh Einayim', he: 'יפה עיניים' },
      he: [
        { text: 'הָעוֹמְדִים וּמִתְפַּלְלִין בְּחוּצָה לָאָרֶץ ' },
        mark('הוֹפְכִין אֶת פְּנֵיהֶן', Y),
        { text: ' כְּלַפֵּי אֶרֶץ יִשְׂרָאֵל… הָעוֹמְדִין וּמִתְפַּלְלִין בְּאֶרֶץ יִשְׂרָאֵל ' },
        mark('הוֹפְכִין אֶת פְּנֵיהֶן', Y),
        { text: ' כְּלַפֵּי יְרוּשָׁלַיִם… הָעוֹמְדִים וּמִתְפַּלְלִין בִּירוּשָׁלַםִ ' },
        mark('הוֹפְכִין פְּנֵיהֶן', Y),
        { text: ' כְּלַפֵּי ' },
        mark('הַר הַבַּיִת', Y),
        { text: '… הָעוֹמְדִים וּמִתְפַּלְלִין ' },
        mark('בְּהַר הַבַּיִת', Y),
        { text: ' ' },
        mark('הוֹפְכִין פְּנֵיהֶן', Y),
        { text: ' כְּלַפֵּי בֵּית קָדְשֵׁי הַקֳּדָשִׁים… נִמְצְאוּ כָל יִשְׂרָאֵל ' },
        mark('מִתְפַּלְלִין אֶל', Y),
        { text: ' מָקוֹם אֶחָד.' },
      ],
      en: 'Those who are praying outside the Land turn their faces towards the Land of Israel… Those who are praying in the Land of Israel turn their faces towards Jerusalem… Those who are praying in Jerusalem turn their faces towards the Temple Mount… Those who are praying on the Temple Mount turn their faces towards the Holiest of Holies… It turns out that all of Israel pray towards one place.',
      parallelId: 'p-b-30a.9--y-4.5.4_5',
      readerPath: readerPath(9, 'p-b-30a.9--y-4.5.4_5', 'direct-talmud'),
    },
    {
      id: 'tosefta',
      line: 'baraita',
      category: 'tosefta',
      glyph: 'ת',
      pill: { en: 'Tosefta 3:16', he: 'תוספתא ג׳:ט״ז' },
      heading: { en: 'Tosefta · Tosefta Berakhot 3:16', he: 'תוספתא · תוספתא ברכות ג׳:ט״ז' },
      source: SEFARIA_MESORAT,
      he: [
        { text: 'היה עומד בחו"ל יכוין את לבו כנגד ארץ ישראל… היה עומד בא"י יכוין את לבו כנגד ירושלים… העומדים בירושלים ' },
        mark('מתפללין', T),
        { text: ' כנגד בית המקדש… העומדים במקדש יכונו את לבן כנגד בית קדשי הקדשים… ונמצאו כל ישראל ' },
        mark('מתפללין', T),
        { text: ' למקום אחד.' },
      ],
      en: 'One standing outside the Land should focus his heart toward the Land of Israel… One standing in the Land of Israel should focus his heart toward Jerusalem… Those standing in Jerusalem pray toward the Temple… Those standing in the Temple should focus their hearts toward the Holy of Holies… And so all of Israel pray toward one place.',
      parallelId: 'p-b-30a.8_9--tosefta-berakhot-3.16',
      readerPath: readerPath(9, 'p-b-30a.8_9--tosefta-berakhot-3.16', 'tosefta'),
    },
    {
      id: 'midrash',
      line: 'baraita',
      category: 'midrash',
      glyph: 'מד',
      pill: { en: 'Shir HaShirim Rabbah', he: 'שיר השירים רבה' },
      heading: { en: 'Midrash · Shir HaShirim Rabbah 4:4:8', he: 'מדרש · שיר השירים רבה ד׳:ד׳:ח׳' },
      source: SEFARIA_MESORAT,
      he: [
        { text: 'דָּבָר אַחֵר, ' },
        mark('תַּלְפִּיוֹת, תֵּל שֶׁמִּתְפַּלְּלִים בּוֹ כָּל פִּיּוֹת', M),
        { text: '. מִכָּאן אָמְרוּ הָעוֹמְדִים בְּחוּצָה לָאָרֶץ וּמִתְפַּלְּלִין ' },
        mark('הוֹפְכִין פְּנֵיהֶם', M),
        { text: ' לְאֶרֶץ יִשְׂרָאֵל… הָעוֹמְדִין בְּאֶרֶץ יִשְׂרָאֵל ' },
        mark('הוֹפְכִין פְּנֵיהֶם', M),
        { text: ' כְּנֶגֶד יְרוּשָׁלַיִם וּמִתְפַּלְּלִין… הָעוֹמְדִים וּמִתְפַּלְּלִים בִּירוּשָׁלַיִם ' },
        mark('הוֹפְכִין פְּנֵיהֶן', M),
        { text: ' כְּנֶגֶד הַמִּקְדָּשׁ… הָעוֹמְדִים ' },
        mark('בְּהַר הַבַּיִת', M),
        { text: ' ' },
        mark('הוֹפְכִים פְּנֵיהֶם', M),
        { text: ' כְּנֶגֶד קָדְשֵׁי הַקֳּדָשִׁים וּמִתְפַּלְּלִין… נִמְצְאוּ כָּל יִשְׂרָאֵל ' },
        mark('מִתְפַּלְּלִין אֶל', M),
        { text: ' מָקוֹם אֶחָד.' },
      ],
      en: 'Another matter: “Magnificently [talpiyot]” – a mound [tel] toward which all mouths [piyot] pray; from here they said: Those standing outside the Land of Israel and praying should turn their faces toward the Land of Israel… Those standing in the Land of Israel turn their faces toward Jerusalem and pray… Those standing and praying in Jerusalem turn their faces toward the Temple… Those standing on the Temple Mount turn their faces toward the Holy of Holies… The result is that all of Israel are praying toward one place.',
      parallelId: 'p-b-30a.9--shir-hashirim-rabbah-4.4.8',
      readerPath: readerPath(9, 'p-b-30a.9--shir-hashirim-rabbah-4.4.8', 'midrash'),
    },
    {
      id: 'mishnah',
      line: 'mishnah',
      category: 'shared-mishnah',
      glyph: 'מ',
      pill: { en: 'Yerushalmi 4:6', he: 'ירושלמי ד׳:ו׳' },
      heading: { en: 'Shared Mishnah · Yerushalmi Berakhot 4:6:1', he: 'משנה משותפת · ירושלמי ברכות ד׳:ו׳:א׳' },
      source: { en: 'Sefaria links (Mishnah in Talmud) · Mishnah Berakhot 4:7', he: 'קישורי ספריא (משנה בתלמוד) · משנה ברכות ד׳:ז׳' },
      he: [
        { text: 'משנה: רִבִּי אֶלְעָזָר בֶּן עֲזַרְיָה אוֹמֵר אֵין תְּפִילַּת הַמּוּסָפִין אֶלָּא בְּחֶבֶר עִיר. וַחֲכָמִים אוֹמְרִים בְּחֶבֶר עִיר וּשְׁלֹא בְּחֶבֶר עִיר. רִבִּי יְהוּדָה אוֹמֵר מִשְּׁמוֹ כָּל מָקוֹם שֶׁיֵּשׁ ' },
        mark('בּוֹ', 'mishnah'),
        { text: ' חֶבֶר עִיר ' },
        mark('הַיָּחִיד', 'mishnah'),
        { text: ' פָּטוּר מִתְּפִילַּת הַמּוּסָפִין.' },
      ],
      en: 'MISHNAH: Rebbi Eleazar ben Azariah says, Musaph prayer is said only in an organized community, but the Sages say, with and without an organized community. Rebbi Yehudah says in his name, at any place where there is an organized community a private person is free from reciting Musaph prayers.',
      parallelId: 'p-b-30a.17--y-4.6.1',
      readerPath: readerPath(17, 'p-b-30a.17--y-4.6.1', 'shared-mishnah'),
    },
  ] as PreviewParallel[],
  /** Which view each rail row opens. */
  railView: { 'shared-mishnah': 'mishnah', 'direct-talmud': 'yerushalmi', tosefta: 'tosefta', midrash: 'midrash' } as Record<ParallelCategory, PreviewViewId>,
  /** Parallels on Berakhot 30a by category (all 14 precomputed entries). */
  counts: { 'shared-mishnah': 1, 'direct-talmud': 6, tosefta: 5, midrash: 2 } as Record<ParallelCategory, number>,
  /** Rail badge letters: every Talmud parallel on this amud points into the Yerushalmi, so י (D-027). */
  glyphs: { 'shared-mishnah': 'מ', 'direct-talmud': 'י', tosefta: 'ת', midrash: 'מד' } as Record<ParallelCategory, string>,
};

/** Famous passages offered under the preview. */
export const HOME_FAMOUS_PASSAGES = [
  { tractate: 'berakhot', sectionId: '2a', blurb: { en: 'When is the evening Shema said?', he: 'מאימתי קורין את שמע בערבין?' } },
  { tractate: 'shabbat', sectionId: '21b', blurb: { en: 'What is Hanukkah?', he: 'מאי חנוכה?' } },
  { tractate: 'bava-metzia', sectionId: '59b', blurb: { en: 'The oven of Akhnai', he: 'תנורו של עכנאי' } },
] as const;
