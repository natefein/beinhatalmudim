// Tractate picker (D-024). Only Berakhot has data (D-001); the rest are shown greyed out as
// "coming soon" so readers see where the project is heading. Names live in i18n.ts.

export const TRACTATES = ['berakhot', 'shabbat', 'eruvin', 'pesachim', 'yoma', 'sukkah', 'megillah', 'taanit'] as const;
export type TractateId = (typeof TRACTATES)[number];

/** The one tractate with data today; every URL and data file is scoped to it. */
export const ACTIVE_TRACTATE: TractateId = 'berakhot';

export const isAvailableTractate = (id: TractateId) => id === ACTIVE_TRACTATE;
