// Static reader preview on the Home Screen (D-044, D-045, D-082): four passages, each beside its parallel. Bundled as data,
// so `/` makes no network request (D-031). It shows references and texts only, and no words of ours about them (D-081).
//
// Texts are copied from the editions the reader shows; "…" marks words left out.
//   Bavli        William Davidson Edition - Vocalized Aramaic / William Davidson Edition - English (CC-BY-NC)
//   Yerushalmi   The Jerusalem Talmud, edition / translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter,
//                1999-2015 (CC-BY)
//   Tosefta 3:16 Tosefta B'rachot (Public Domain) / Tosefta Online (license not stated by Sefaria)
//   Shir HaShirim Rabbah 4:4:8   Midrash Rabbah -- TE (CC-BY-NC) / The Sefaria Midrash Rabbah, 2022 (CC-BY)
// `entry` is the built parallel itself, copied whole from public/data/parallels/. Its citation, source line and reader link are
// worked out from it by the same functions the reader uses, and the Diff marks by the same comparison; whether a pair is
// highlighted at all follows the full pair in the reader (`lowOverlap`).
// tests/homePreview.test.ts checks every text, entry, count and link.

import type { ParallelCategory, ParallelEntry } from '../core/types';
import type { UiLang } from './i18n';
import type { TractateId } from './tractates';

export type PreviewViewId = 'yerushalmi' | 'tosefta' | 'midrash' | 'mishnah';

export interface PreviewLine {
  /** First and last line of the Bavli passage. */
  span: readonly [number, number];
  he: string;
  /** Edition HTML: bold is the literal translation, as in the reader. */
  en: string;
}

export interface PreviewView {
  id: PreviewViewId;
  /** Key in the passage's `lines`. */
  line: string;
  /** Short name on the switch, where one line has several parallels. */
  pill?: Record<UiLang, string>;
  he: string;
  en: string;
  /**
   * The reader finds too few words in common in the full pair behind `entry` and the line's `span`, so it highlights nothing.
   * The card follows that result, not its own shorter excerpts (Berakhot 33b: 4 of 78 words in full, 4 of 25 in the excerpt).
   */
  lowOverlap: boolean;
  entry: ParallelEntry;
}

/** One category row of the rail: it switches the card to `view`, or opens a parallel that the card does not hold. */
export interface PreviewRailRow {
  category: ParallelCategory;
  /** Parallels of this category on the amud. */
  count: number;
  glyph: string;
  view?: PreviewViewId;
  open?: { span: readonly [number, number]; parallelId: string };
}

export interface PreviewPassage {
  id: string;
  tractate: TractateId;
  sectionId: string;
  /** Subject of the passage, in two or three neutral words. */
  topic: Record<UiLang, string>;
  lines: Record<string, PreviewLine>;
  views: PreviewView[];
  rail: PreviewRailRow[];
}

/** Reader URL that opens the amud with this parallel selected. */
export function previewReaderPath(p: Pick<PreviewPassage, 'tractate' | 'sectionId'>, span: readonly [number, number], parallelId: string, category: ParallelCategory): string {
  const lines = span[0] === span[1] ? `${span[0]}` : `${span[0]}-${span[1]}`;
  return `/bavli/${p.tractate}/${p.sectionId}?span=${lines}&parallel=${parallelId}&cat=${category}`;
}

export const HOME_PREVIEWS: readonly PreviewPassage[] = [
  {
    id: 'shabbat-39a',
    tractate: 'shabbat',
    sectionId: '39a',
    topic: { en: 'Heat from the sun', he: 'תולדות החמה' },
    lines: {
      main: {
        span: [5, 5],
        he: 'מֵיתִיבִי, רַבָּן שִׁמְעוֹן בֶּן גַּמְלִיאֵל אוֹמֵר: מְגַלְגְּלִין בֵּיצָה עַל גַּבֵּי גַּג רוֹתֵחַ, וְאֵין מְגַלְגְּלִין בֵּיצָה עַל גַּבֵּי סִיד רוֹתֵחַ…',
        en: 'The Gemara <b>raises an objection</b> from that which was taught in a <i>baraita</i>: <b>Rabban Shimon ben Gamliel says: One may slightly roast an egg on a hot rooftop</b> heated by the sun; <b>however, one may not slightly roast an egg on top of boiling limestone.</b> …',
      },
    },
    views: [
      {
        id: 'yerushalmi',
        line: 'main',
        he: 'תַּמָּן אָמְרִין. חַמָּה מוּתֶּרֶת. תּוֹלְדַת חַמָּה אֲסוּרָה. רַבָּנִן דְּהָכָא אָמְרִין. בֵּין חַמָּה בֵּין תּוֹלְדַת חַמָּה מוּתֶּרֶת… מַתְנִיתָא פְלִיגָא עַל רַבָּנִין דְּתַמָּן. דְּתַנֵּי. רַבָּן שִׁמְעוֹן בֶּן גַּמְלִיאֵל אוֹמֵר. מְגַלְגְּלִין בֵּצִים עַל גַּב גַּג שֶׁלְּסִיד רוֹתֵח וְאֵין מְגַלְגְּלִין בֵּצִים עַל גַּבֵּי עָפָר רוֹתֵחַ…',
        en: 'There, they say, the sun is permitted, a derivative of the sun is forbidden. The rabbis here say, both the sun and derivatives of the sun are permitted. … A <i>baraita</i> disagrees with the rabbis there, as it was stated: “Rabban Simeon ben Gamliel says, one soft-boils eggs on a boiling hot whitewashed roof but one does not soft-boil eggs in boiling hot dust.” …',
        lowOverlap: false,
        entry: {"id": "p-shabbat-39a.5--jerusalem-talmud-shabbat-3.3.6", "sourceRef": {"corpus": "bavli", "book": "Shabbat", "sectionId": "39a", "startSegment": 5, "endSegment": 5, "canonicalRef": "Shabbat 39a:5"}, "targetRef": {"corpus": "yerushalmi", "book": "Jerusalem Talmud Shabbat", "sectionId": "3:3", "startSegment": 6, "endSegment": 6, "canonicalRef": "Jerusalem Talmud Shabbat 3:3:6"}, "category": "direct-talmud", "sources": ["direct-talmud"], "linkTypes": [""], "note": null, "sourceAnchor": null, "sefariaUrl": "https://www.sefaria.org/Jerusalem_Talmud_Shabbat.3.3.6", "reverseId": "p-jerusalem-talmud-shabbat-3.3.6--shabbat-39a.5", "snippetId": null, "alsoAttestedBy": [{"source": "tosefta-kifshutah", "ref": "Tosefta Kifshutah on Shabbat 2:22:1", "url": "https://www.sefaria.org/Tosefta_Kifshutah_on_Shabbat.2.22.1"}, {"source": "yefeh-einayim", "note": "מגלגלין ביצה"}, {"source": "mareh-hapanim", "ref": "Mareh HaPanim on Jerusalem Talmud Shabbat 3:3:6:1", "url": "https://www.sefaria.org/Mareh_HaPanim_on_Jerusalem_Talmud_Shabbat.3.3.6.1"}]},
      },
    ],
    rail: [
      { category: 'direct-talmud', count: 3, glyph: 'י', view: 'yerushalmi' },
      { category: 'tosefta', count: 2, glyph: 'ת', open: { span: [5, 5], parallelId: 'p-shabbat-39a.5--tosefta-shabbat-lieberman-2.22' } },
    ],
  },
  {
    id: 'berakhot-33b',
    tractate: 'berakhot',
    sectionId: '33b',
    topic: { en: 'Praises in prayer', he: 'שבחים בתפילה' },
    lines: {
      main: {
        span: [21, 22],
        he: 'הַהוּא דִּנְחֵית קַמֵּיהּ דְּרַבִּי חֲנִינָא, אֲמַר ״הָאֵל הַגָּדוֹל הַגִּבּוֹר וְהַנּוֹרָא וְהָאַדִּיר וְהָעִזּוּז וְהַיָּראוּי, הֶחָזָק וְהָאַמִּיץ וְהַוַּדַּאי וְהַנִּכְבָּד״. … סַיֵּימְתִּינְהוּ לְכוּלְּהוּ שִׁבְחֵי דְמָרָךְ?! לְמָה לִי כּוּלֵּי הַאי? …',
        en: 'With regard to additions to prayers formulated by the Sages, The Gemara relates that <b>a particular</b> individual <b>descended before the ark</b> as prayer leader <b>in the presence of Rabbi Ḥanina.</b> He extended his prayer and <b>said: God, the great, mighty, awesome, powerful, mighty, awe-inspiring, strong, fearless, steadfast and honored.</b> … <b>Have you concluded all of the praises of your Master? Why do I need all of this</b> superfluous praise? …',
      },
    },
    views: [
      {
        id: 'yerushalmi',
        line: 'main',
        he: 'רִבִּי יוֹחָנָן וְרִבִּי יוֹנָתָן אָזְלִין מִיעֲבֵד שְׁלָמָא בְּאִילֵּין קִרְיָיתָא דִּדְּרוֹמָה עָלוּן לְחָד אֲתַר וְאַשְׁכְּחוּן לְחַזָּנָא דַּאֲמַר הָאֵל הַגָּדוֹל הַגִּבּוֹר וְהַנּוֹרָא הָאַבִּיר וְהָאַמִּיץ וְשִׁיתְּקוּ אוֹתוֹ. אָמְרוּ לוֹ אֵין לְךָ רְשׁוּת לְהוֹסִיף עַַל מַטְבֵּעַ שֶׁטָּבְעוּ חֲכָמִים בִּבְרָכוֹת…',
        en: 'Rebbi Yoḥanan and Rebbi Jonathan went to make peace in the Southern settlements. They came to a place where they found the reader saying: “The great God, the strong and awe-inspiring, the noble and overpowering;” they stopped him and told him: you are not permitted to add to the formula the Sages coined for benedictions. …',
        lowOverlap: true,
        entry: {"id": "p-b-33b.21_22--y-9.1.6", "sourceRef": {"corpus": "bavli", "book": "Berakhot", "sectionId": "33b", "startSegment": 21, "endSegment": 22, "canonicalRef": "Berakhot 33b:21-22"}, "targetRef": {"corpus": "yerushalmi", "book": "Jerusalem Talmud Berakhot", "sectionId": "9:1", "startSegment": 6, "endSegment": 6, "canonicalRef": "Jerusalem Talmud Berakhot 9:1:6"}, "category": "direct-talmud", "sources": ["direct-talmud"], "linkTypes": ["mesorat hashas"], "note": null, "sourceAnchor": null, "sefariaUrl": "https://www.sefaria.org/Jerusalem_Talmud_Berakhot.9.1.6", "reverseId": "p-y-9.1.6--b-33b.21_22", "snippetId": null, "alsoAttestedBy": [{"source": "yefeh-einayim", "note": "ההוא דנחית קמיה דר\"ח"}, {"source": "mareh-hapanim", "ref": "Mareh HaPanim on Jerusalem Talmud Berakhot 9:1:6:1", "url": "https://www.sefaria.org/Mareh_HaPanim_on_Jerusalem_Talmud_Berakhot.9.1.6.1"}]},
      },
    ],
    rail: [
      { category: 'shared-mishnah', count: 1, glyph: 'מ', open: { span: [16, 16], parallelId: 'p-b-33b.16--y-5.3.1' } },
      { category: 'direct-talmud', count: 9, glyph: 'י', view: 'yerushalmi' },
      { category: 'midrash', count: 1, glyph: 'מד', open: { span: [22, 22], parallelId: 'p-b-33b.22--midrash-tehillim-19.2' } },
    ],
  },
  {
    id: 'shabbat-149b',
    tractate: 'shabbat',
    sectionId: '149b',
    topic: { en: 'Interest within a household', he: 'ריבית בבני הבית' },
    lines: {
      main: {
        span: [2, 2],
        he: 'אִי הָכִי בָּנָיו וּבְנֵי בֵּיתוֹ נָמֵי! בָּנָיו וּבְנֵי בֵּיתוֹ הַיְינוּ טַעְמָא — כִּדְרַב יְהוּדָה אָמַר רַב. דְּאָמַר רַב יְהוּדָה אָמַר רַב: מוּתָּר לְהַלְווֹת בָּנָיו וּבְנֵי בֵיתוֹ בְּרִבִּית כְּדֵי לְהַטְעִימָן טַעַם רִבִּית.',
        en: 'The Gemara asks: <b>If</b> this is <b>so,</b> and one violates so many prohibitions when drawing lots, it should be prohibited to do so with <b>one’s children and family members also.</b> The Gemara answers: With regard to <b>one’s children and family members, this is the reason</b> that it is permitted: <b>It is like</b> the ruling that <b>Rav Yehuda</b> said that <b>Rav said, for Rav Yehuda said</b> that <b>Rav said: It is permitted to loan to one’s children and family members with interest, in order to let them experience a taste of</b> how difficult it is to repay a loan taken with <b>interest.</b> …',
      },
    },
    views: [
      {
        id: 'yerushalmi',
        line: 'main',
        he: 'לוֹוֶה אָדָם מִבָּנָיו וּבְנֹתָיו בְּרִיבִּית אֶלָּא שֶׁמְּחַנְּכָן בָּרִיבִּית. אָמַר רַב. כְּגוֹן אֲנָא לְרַבָּה בַּר בַּר חָנָה וְרַבָּה בַּר בַּר חָנָה לִי…',
        en: '“A person may borrow from his sons or daughters on interest, but he educates them for interest.” Rav said, e. g., I from Rabba bar bar Ḥana or Rabba bar bar Ḥana from me. …',
        lowOverlap: true,
        entry: {"id": "p-shabbat-149b.2--jerusalem-talmud-bava-metzia-5.5.8", "sourceRef": {"corpus": "bavli", "book": "Shabbat", "sectionId": "149b", "startSegment": 2, "endSegment": 2, "canonicalRef": "Shabbat 149b:2"}, "targetRef": {"corpus": "yerushalmi", "book": "Jerusalem Talmud Bava Metzia", "sectionId": "5:5", "startSegment": 8, "endSegment": 8, "canonicalRef": "Jerusalem Talmud Bava Metzia 5:5:8"}, "category": "direct-talmud", "sources": ["direct-talmud"], "linkTypes": [], "note": null, "sourceAnchor": "מותר להלוות בניו", "sefariaUrl": "https://www.sefaria.org/Jerusalem_Talmud_Bava_Metzia.5.5.8", "reverseId": "p-jerusalem-talmud-bava-metzia-5.5.8--shabbat-149b.2", "snippetId": null, "provenance": "yefeh-einayim"},
      },
    ],
    rail: [
      { category: 'direct-talmud', count: 2, glyph: 'י', view: 'yerushalmi' },
      { category: 'midrash', count: 2, glyph: 'מד', open: { span: [10, 10], parallelId: 'p-shabbat-149b.10--mekhilta-derabbi-shimon-ben-yochai-15.1' } },
    ],
  },
  {
    id: 'berakhot-30a',
    tractate: 'berakhot',
    sectionId: '30a',
    topic: { en: 'Direction of prayer', he: 'כיוון התפילה' },
    lines: {
      baraita: {
        span: [9, 9],
        he: 'הָיָה עוֹמֵד בְּחוּץ לָאָרֶץ — יְכַוֵּין אֶת לִבּוֹ כְּנֶגֶד אֶרֶץ יִשְׂרָאֵל… הָיָה עוֹמֵד בְּאֶרֶץ יִשְׂרָאֵל — יְכַוֵּין אֶת לִבּוֹ כְּנֶגֶד יְרוּשָׁלַיִם… הָיָה עוֹמֵד בִּירוּשָׁלַיִם — יְכַוֵּין אֶת לִבּוֹ כְּנֶגֶד בֵּית הַמִּקְדָּשׁ… הָיָה עוֹמֵד בְּבֵית הַמִּקְדָּשׁ — יְכַוֵּין אֶת לִבּוֹ כְּנֶגֶד בֵּית קׇדְשֵׁי הַקֳּדָשִׁים… הָיָה עוֹמֵד בְּבֵית קׇדְשֵׁי הַקֳּדָשִׁים — יְכַוֵּין אֶת לִבּוֹ כְּנֶגֶד בֵּית הַכַּפּוֹרֶת… נִמְצְאוּ כׇּל יִשְׂרָאֵל מְכַוְּונִין אֶת לִבָּם לְמָקוֹם אֶחָד.',
        en: '<b>One who was standing</b> in prayer <b>in the Diaspora should focus his heart toward Eretz Yisrael</b>… <b>One who was standing in Eretz Yisrael should focus his heart toward Jerusalem</b>… <b>One who was standing in Jerusalem should focus his heart toward the Temple</b>… <b>One who was standing in the Temple should focus his heart toward the Holy of Holies</b>… <b>One who was standing in the Holy of Holies should focus his heart toward the seat of the ark-cover [<i>kapporet</i>]</b>… <b>Consequently, all of</b> the people of <b>Israel focus</b> themselves <b>focusing their hearts toward one place</b>…',
      },
      mishnah: {
        span: [17, 17],
        he: 'מַתְנִי׳ רַבִּי אֶלְעָזָר בֶּן עֲזַרְיָה אוֹמֵר: אֵין תְּפִלַּת הַמּוּסָפִין אֶלָּא בְּחֶבֶר עִיר. וַחֲכָמִים אוֹמְרִים: בְּחֶבֶר עִיר וְשֶׁלֹּא בְּחֶבֶר עִיר. רַבִּי יְהוּדָה אוֹמֵר מִשְּׁמוֹ: כׇּל מָקוֹם שֶׁיֵּשׁ שָׁם חֶבֶר עִיר — יָחִיד פָּטוּר מִתְּפִלַּת הַמּוּסָפִין.',
        en: '<strong>MISHNA:</strong> <b>Rabbi Elazar ben Azarya says: The additional prayer is only</b> recited <b>in a city where there is a quorum of ten [<i>ḥever ir</i>]. The Rabbis say:</b> One may recite the additional prayer <b>with a <i>ḥever ir</i> or without a <i>ḥever ir.</i> Rabbi Yehuda says</b> another opinion <b>in his name,</b> the name of Rabbi Elazar ben Azarya: <b>Any place where there is a <i>ḥever ir</i>, an individual is</b> completely <b>exempt from</b> reciting <b>the additional prayer.</b>',
      },
    },
    views: [
      {
        id: 'yerushalmi',
        line: 'baraita',
        pill: { en: 'Yerushalmi 4:5', he: 'ירושלמי ד׳:ה׳' },
        he: 'הָעוֹמְדִים וּמִתְפַּלְלִין בְּחוּצָה לָאָרֶץ הוֹפְכִין אֶת פְּנֵיהֶן כְּלַפֵּי אֶרֶץ יִשְׂרָאֵל… הָעוֹמְדִין וּמִתְפַּלְלִין בְּאֶרֶץ יִשְׂרָאֵל הוֹפְכִין אֶת פְּנֵיהֶן כְּלַפֵּי יְרוּשָׁלַיִם… הָעוֹמְדִים וּמִתְפַּלְלִין בִּירוּשָׁלַםִ הוֹפְכִין פְּנֵיהֶן כְּלַפֵּי הַר הַבַּיִת… הָעוֹמְדִים וּמִתְפַּלְלִין בְּהַר הַבַּיִת הוֹפְכִין פְּנֵיהֶן כְּלַפֵּי בֵּית קָדְשֵׁי הַקֳּדָשִׁים… נִמְצְאוּ כָל יִשְׂרָאֵל מִתְפַּלְלִין אֶל מָקוֹם אֶחָד.',
        en: 'Those who are praying outside the Land turn their faces towards the Land of Israel… Those who are praying in the Land of Israel turn their faces towards Jerusalem… Those who are praying in Jerusalem turn their faces towards the Temple Mount… Those who are praying on the Temple Mount turn their faces towards the Holiest of Holies… It turns out that all of Israel pray towards one place.',
        lowOverlap: false,
        entry: {"id": "p-b-30a.9--y-4.5.4_5", "sourceRef": {"corpus": "bavli", "book": "Berakhot", "sectionId": "30a", "startSegment": 9, "endSegment": 9, "canonicalRef": "Berakhot 30a:9"}, "targetRef": {"corpus": "yerushalmi", "book": "Jerusalem Talmud Berakhot", "sectionId": "4:5", "startSegment": 4, "endSegment": 5, "canonicalRef": "Jerusalem Talmud Berakhot 4:5:4-5"}, "category": "direct-talmud", "sources": ["direct-talmud"], "linkTypes": [], "note": null, "sourceAnchor": "נמצאו כל", "sefariaUrl": "https://www.sefaria.org/Jerusalem_Talmud_Berakhot.4.5.4-5", "reverseId": "p-y-4.5.4_5--b-30a.9", "snippetId": null, "provenance": "yefeh-einayim", "alsoAttestedBy": [{"source": "mareh-hapanim", "ref": "Mareh HaPanim on Jerusalem Talmud Berakhot 4:5:5:1", "url": "https://www.sefaria.org/Mareh_HaPanim_on_Jerusalem_Talmud_Berakhot.4.5.5.1"}]},
      },
      {
        id: 'tosefta',
        line: 'baraita',
        pill: { en: 'Tosefta 3:16', he: 'תוספתא ג׳:ט״ז' },
        he: 'היה עומד בחו"ל יכוין את לבו כנגד ארץ ישראל… היה עומד בא"י יכוין את לבו כנגד ירושלים… העומדים בירושלים מתפללין כנגד בית המקדש… העומדים במקדש יכונו את לבן כנגד בית קדשי הקדשים… ונמצאו כל ישראל מתפללין למקום אחד.',
        en: 'Those that are standing outside of the Land of Israel [should] direct their hearts towards the Land of Israel… Those that are standing in the Land of Israel [should] direct their hearts towards Yerushalayim… Those that are standing in Yerushalayim [should] direct their hearts towards Bet Hamikdash (Temple)… Those that are standing inside the Bet Hamikdash [should] direct their hearts towards the Holy of Holies… And it will come out that all of the Jewish people will be praying towards one place.',
        lowOverlap: false,
        entry: {"id": "p-b-30a.8_9--tosefta-berakhot-3.16", "sourceRef": {"corpus": "bavli", "book": "Berakhot", "sectionId": "30a", "startSegment": 8, "endSegment": 9, "canonicalRef": "Berakhot 30a:8-9"}, "targetRef": {"corpus": "tosefta", "book": "Tosefta Berakhot", "sectionId": "Tosefta Berakhot 3", "startSegment": 16, "endSegment": 16, "canonicalRef": "Tosefta Berakhot 3:16", "heRef": "תוספתא ברכות ג׳:ט״ז"}, "category": "tosefta", "sources": ["tosefta"], "linkTypes": ["mesorat hashas"], "note": null, "sourceAnchor": null, "sefariaUrl": "https://www.sefaria.org/Tosefta_Berakhot.3.16", "reverseId": null, "snippetId": "Tosefta Berakhot 3:16", "alsoAttestedBy": [{"source": "tosefta-kifshutah", "ref": "Tosefta Kifshutah on Berakhot 3:16:1", "url": "https://www.sefaria.org/Tosefta_Kifshutah_on_Berakhot.3.16.1"}]},
      },
      {
        id: 'midrash',
        line: 'baraita',
        pill: { en: 'Shir HaShirim Rabbah', he: 'שיר השירים רבה' },
        he: 'דָּבָר אַחֵר, תַּלְפִּיוֹת, תֵּל שֶׁמִּתְפַּלְּלִים בּוֹ כָּל פִּיּוֹת. מִכָּאן אָמְרוּ הָעוֹמְדִים בְּחוּצָה לָאָרֶץ וּמִתְפַּלְּלִין הוֹפְכִין פְּנֵיהֶם לְאֶרֶץ יִשְׂרָאֵל… הָעוֹמְדִין בְּאֶרֶץ יִשְׂרָאֵל הוֹפְכִין פְּנֵיהֶם כְּנֶגֶד יְרוּשָׁלַיִם וּמִתְפַּלְּלִין… הָעוֹמְדִים וּמִתְפַּלְּלִים בִּירוּשָׁלַיִם הוֹפְכִין פְּנֵיהֶן כְּנֶגֶד הַמִּקְדָּשׁ… הָעוֹמְדִים בְּהַר הַבַּיִת הוֹפְכִים פְּנֵיהֶם כְּנֶגֶד קָדְשֵׁי הַקֳּדָשִׁים וּמִתְפַּלְּלִין… נִמְצְאוּ כָּל יִשְׂרָאֵל מִתְפַּלְּלִין אֶל מָקוֹם אֶחָד.',
        en: 'Another matter: “Magnificently [<i>talpiyot</i>]” – a mound [<i>tel</i>] toward which all mouths [<i>piyot</i>] pray; from here they said: Those standing outside the Land of Israel and praying should turn their faces toward the Land of Israel… Those standing in the Land of Israel turn their faces toward Jerusalem and pray… Those standing and praying in Jerusalem turn their faces toward the Temple… Those standing on the Temple Mount turn their faces toward the Holy of Holies… The result is that all of Israel are praying toward one place.',
        lowOverlap: false,
        entry: {"id": "p-b-30a.9--shir-hashirim-rabbah-4.4.8", "sourceRef": {"corpus": "bavli", "book": "Berakhot", "sectionId": "30a", "startSegment": 9, "endSegment": 9, "canonicalRef": "Berakhot 30a:9"}, "targetRef": {"corpus": "midrash", "book": "Shir HaShirim Rabbah", "sectionId": "Shir HaShirim Rabbah 4:4", "startSegment": 8, "endSegment": 8, "canonicalRef": "Shir HaShirim Rabbah 4:4:8", "heRef": "שיר השירים רבה ד׳:ד׳:ח׳"}, "category": "midrash", "sources": ["midrash"], "linkTypes": ["mesorat hashas"], "note": null, "sourceAnchor": null, "sefariaUrl": "https://www.sefaria.org/Shir_HaShirim_Rabbah.4.4.8", "reverseId": null, "snippetId": "Shir HaShirim Rabbah 4:4:8"},
      },
      {
        id: 'mishnah',
        line: 'mishnah',
        he: 'משנה: רִבִּי אֶלְעָזָר בֶּן עֲזַרְיָה אוֹמֵר אֵין תְּפִילַּת הַמּוּסָפִין אֶלָּא בְּחֶבֶר עִיר. וַחֲכָמִים אוֹמְרִים בְּחֶבֶר עִיר וּשְׁלֹא בְּחֶבֶר עִיר. רִבִּי יְהוּדָה אוֹמֵר מִשְּׁמוֹ כָּל מָקוֹם שֶׁיֵּשׁ בּוֹ חֶבֶר עִיר הַיָּחִיד פָּטוּר מִתְּפִילַּת הַמּוּסָפִין.',
        en: '<strong>MISHNAH:</strong> Rebbi Eleazar ben Azariah says, <i>Musaph</i> prayer is said only in an organized community, but the Sages say, with and without an organized community. Rebbi Yehudah says in his name, at any place where there is an organized community a private person is free from reciting <i>Musaph</i> prayers.',
        lowOverlap: false,
        entry: {"id": "p-b-30a.17--y-4.6.1", "sourceRef": {"corpus": "bavli", "book": "Berakhot", "sectionId": "30a", "startSegment": 17, "endSegment": 17, "canonicalRef": "Berakhot 30a:17"}, "targetRef": {"corpus": "yerushalmi", "book": "Jerusalem Talmud Berakhot", "sectionId": "4:6", "startSegment": 1, "endSegment": 1, "canonicalRef": "Jerusalem Talmud Berakhot 4:6:1"}, "category": "shared-mishnah", "sources": ["shared-mishnah"], "linkTypes": ["mishnah in talmud", "related passage"], "note": "Mishnah Berakhot 4:7", "sourceAnchor": null, "sefariaUrl": "https://www.sefaria.org/Jerusalem_Talmud_Berakhot.4.6.1", "reverseId": "p-y-4.6.1--b-30a.17", "snippetId": null},
      },
    ],
    rail: [
      { category: 'shared-mishnah', count: 1, glyph: 'מ', view: 'mishnah' },
      { category: 'direct-talmud', count: 8, glyph: 'י', view: 'yerushalmi' },
      { category: 'tosefta', count: 5, glyph: 'ת', view: 'tosefta' },
      { category: 'midrash', count: 2, glyph: 'מד', view: 'midrash' },
    ],
  },
];

/** Famous passages offered under the preview. */
export const HOME_FAMOUS_PASSAGES = [
  { tractate: 'berakhot', sectionId: '2a', blurb: { en: 'When is the evening Shema said?', he: 'מאימתי קורין את שמע בערבין?' } },
  { tractate: 'shabbat', sectionId: '21b', blurb: { en: 'What is Hanukkah?', he: 'מאי חנוכה?' } },
  { tractate: 'bava-metzia', sectionId: '59b', blurb: { en: 'The oven of Akhnai', he: 'תנורו של עכנאי' } },
] as const;
