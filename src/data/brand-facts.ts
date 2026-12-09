/**
 * brand-facts.ts — the single source of truth for every number and claim
 * the agency makes on the public site.
 *
 * RULES (binding, decided by Sharon 2026-12-08):
 *  - No money amounts anywhere (no ₪ / $ / budgets / spend / revenue sums).
 *    Ratios, percentages, multipliers, rankings and counts only.
 *  - No client names, no client logos, no attributed quotes. Clients are
 *    described by industry + place.
 *  - Credentials: ONLY "Google Partner" and "Flashy Partner".
 *  - Experience: "12+ שנה בקידום בגוגל" (founder). Never a founding year.
 *  - Be conservative. If a number can't be defended from the internal
 *    inventory, it does not go here — and if it is not here, it does not go
 *    on the site.
 *
 * `source` fields are internal notes for the team. They are never rendered.
 */

export interface Fact {
  /** The value as displayed, e.g. "12+" or "×3.75". */
  value: string;
  /** Optional numeric part for count-up animations (data-count). */
  count?: number;
  /** Optional suffix rendered after the animated count. */
  suffix?: string;
  /** Short Hebrew label shown next to the value. */
  label: string;
  /** What exactly is counted / compared (may be shown as a footnote). */
  definition: string;
  /** Internal: where the number comes from. NEVER rendered. */
  source: string;
}

/* ------------------------------------------------------------------ */
/* Credentials — the only two badges the site may show                 */
/* ------------------------------------------------------------------ */

export const credentials = {
  googlePartner: {
    name: 'Google Partner',
    profileUrl: 'https://www.google.com/partners/agency?id=5503016301',
    note: 'סוכנות בתוכנית השותפים של Google Ads.',
  },
  flashyPartner: {
    name: 'Flashy Partner',
    profileUrl: 'https://flashy.app/',
    note: 'סוכנות שותפה של Flashy לדיוור, SMS ומועדוני לקוחות.',
  },
} as const;

/** Platforms we work on — expertise wording only, never "certified". */
export const expertise = [
  'Google Ads',
  'Meta Ads',
  'WooCommerce',
  'Shopify',
  'WordPress',
  'Flashy',
  'GA4 ומדידה',
  'SEO מקומי',
] as const;

export const markets = {
  value: 'ישראל וארה״ב',
  line: 'לקוחות בישראל ובארה״ב',
} as const;

/* ------------------------------------------------------------------ */
/* Agency-level facts                                                  */
/* ------------------------------------------------------------------ */

export const facts = {
  yearsGoogle: {
    value: '12+',
    count: 12,
    suffix: '+',
    label: 'שנה בקידום בגוגל',
    definition: 'הניסיון של שרון, המייסד, בניהול קמפיינים וקידום בגוגל.',
    source: 'Sharon decision 2026-12-08. Founder experience, NOT agency age. Do not print a founding year.',
  },
  clientsServed: {
    value: '28+',
    count: 28,
    suffix: '+',
    label: 'עסקים בישראל ובארה״ב שעבדנו איתם',
    definition: 'לקוחות עם עבודה מתועדת: 19 בישראל ו-9 בארה״ב. לא כולל הצעות מחיר שלא יצאו לפועל ולא פרויקטים פנימיים.',
    source: 'portfolio-inventory numbersWall[0]: folders/deliverables under D:\\projects, 19 IL + 9 US.',
  },
  googleAdsAccounts: {
    value: '19',
    count: 19,
    label: 'חשבונות Google Ads שניהלנו',
    definition: 'חשבונות Google Ads נפרדים שעבדנו עליהם (ניהול, הקמה או אודיט מעמיק), אחרי איחוד כפילויות של אותו לקוח.',
    source: 'portfolio-inventory numbersWall[2]: unique client folders, duplicates merged. Conservative (20 possible).',
  },
  smartLandingBusinesses: {
    value: '11',
    count: 11,
    label: 'עסקי שירות על דפי נחיתה דינמיים שלנו',
    definition: 'עסקים (מנעולנים, ארובות, גגות ודלתות מוסך בארה״ב) שרצים על אותה פלטפורמת דפי נחיתה שמתאימה את עצמה למיקום ולחיפוש.',
    source: 'portfolio-inventory numbersWall[3]: 10 tenants + 1 in worktree.',
  },
  aiAssistantsLive: {
    value: '3',
    count: 3,
    label: 'עוזרי AI חיים בחנויות אונליין',
    definition: 'עוזרי חיפוש ומכירה מבוססי AI שעובדים היום מול גולשים בחנויות של לקוחות. עוזר רביעי נבנה ועדיין לא נספר.',
    source: 'portfolio-inventory numbersWall[4]: 4 listed, the 4th (butcher chain) not confirmed live -> 3.',
  },
  businessSystems: {
    value: '5',
    count: 5,
    label: 'מערכות עסקיות שבנינו ללקוחות',
    definition: '2 מערכות ליקוט ותפעול למחסן, מערכת הצעות מחיר עם קונפיגורטור, ו-2 דשבורדים לבעלי עסקים. לא כולל כלים פנימיים שלנו.',
    source: 'portfolio-inventory numbersWall[5..6] minus internal tools: picking x2 + quoting x1 + owner dashboards x2.',
  },
  productsProcessed: {
    value: '6,300+',
    count: 6300,
    suffix: '+',
    label: 'מוצרים שעיבדנו לקטלוגים עם AI ואוטומציה',
    definition: 'מוצרים שעברו עיבוד תמונה, תוכן או ייבוא אוטומטי לשני קטלוגים (ישראל וארה״ב).',
    source: 'portfolio-inventory numbersWall[7]: ~2,184 + 4,153.',
  },
  branchSitesOneDay: {
    value: '10',
    count: 10,
    label: 'אתרי סניפים שעלו בתבנית חדשה ביום אחד',
    definition: 'רשת קצביות: תבנית חדשה שעלתה לכל אתרי הסניפים ברשת באותו יום.',
    source: 'portfolio-inventory numbersWall[11]. Sharon confirmed "רשת קצביות עם 10 סניפים" wording 2026-12-08.',
  },
} satisfies Record<string, Fact>;

/* ------------------------------------------------------------------ */
/* Case-level metrics — referenced by src/data/cases.ts & services.ts   */
/* ------------------------------------------------------------------ */

export const caseMetrics = {
  // Chimney company, Boston (MA)
  chimneyLeads: {
    value: '×3.75',
    label: 'פניות ב-12 ימים',
    definition: '30 פניות מול 8, בחלונות זמן שווים של 12 יום לפני ואחרי.',
    source: 'chimney-panda-lp-report-2026-11-18.html. Spend rose between periods -> show ratios only.',
  },
  chimneyCpl: {
    value: '-49%',
    label: 'עלות לפנייה',
    definition: 'ירידה בעלות הממוצעת לפנייה בין שתי התקופות.',
    source: 'chimney-panda-lp-report-2026-11-18.html (no $ figures on site).',
  },
  chimneyCallRate: {
    value: '×6',
    label: 'שיעור המבקרים שחייגו',
    definition: 'מ-1.3% ל-7.7% מהמבקרים בדף.',
    source: 'chimney-panda-lp-report-2026-11-18.html.',
  },
  // Dynamic landing page platform, US service businesses
  locksmithPageCr: {
    value: '25.3%→30.7%',
    label: 'שיעור המרה של הדף',
    definition: 'שיעור ההמרה של דף הנחיתה על תנועה ממומנת, לפני ואחרי המעבר לדף הדינמי, אצל חברת מנעולנים בארה״ב.',
    source: 'lpusa-performance-report-2026-06-06.html.',
  },
  locksmithInflation: {
    value: '×1.42',
    label: 'ניפוח המרות שחשפנו',
    definition: 'המרות שדווחו לגוגל מול המרות אמיתיות (ספירה כפולה), שנחשפו באודיט מדידה.',
    source: 'lpusa-audit-2026-08-26.html: 528 reported vs 373 real.',
  },
  // Coffee e-commerce store, Israel
  coffeeShoppingDay: {
    value: '×7',
    label: 'הכנסה יומית במבצע',
    definition: 'הכנסה יומית ממוצעת בימי מבצע שופינג מול השבוע שלפניו.',
    source: '_report_2026-11-08_shopil_final/report.html (no ₪ on site).',
  },
  coffeeBfOrders: {
    value: '×7',
    label: 'הזמנות ביממה בבלאק פריידי',
    definition: 'הזמנות ביממה ב-30 השעות הראשונות של המבצע, מול יממה רגילה.',
    source: '_report_2026-11-26_bf/report.html.',
  },
  coffeeBfRevenue: {
    value: '×5.3',
    label: 'הכנסה ביממה בבלאק פריידי',
    definition: 'הכנסה ביממה ב-30 השעות הראשונות של המבצע, מול יממה רגילה.',
    source: '_report_2026-11-26_bf/report.html.',
  },
  coffeeEmailPurchases: {
    value: '64',
    label: 'רכישות מ-5 קמפייני דיוור בחודש',
    definition: 'רכישות שיוחסו ל-5 קמפייני מייל ו-SMS בחודש אחד.',
    source: 'sapore/דוח-עבודה-אוקטובר-2026.md (revenue sum omitted by rule).',
  },
  // Butcher chain, 10 branches
  butcherKiryatOno: {
    value: '10.7→3.8',
    label: 'מיקום ממוצע בגוגל תוך 9 ימים',
    definition: 'מיקום ממוצע בחיפוש "אטליז" + שם העיר של אחד הסניפים, לפי Google Search Console.',
    source: 'tahana-seo-progress-2026-11-09.html.',
  },
  butcherHodHasharon: {
    value: '6.7→3.8',
    label: 'מיקום ממוצע, סניף נוסף',
    definition: 'מיקום ממוצע בחיפוש "קצביה" + שם העיר, לפי Google Search Console.',
    source: 'tahana-local-seo-progress-2026-10-18.html.',
  },
  butcherRamatHasharon: {
    value: '8.1→3.7',
    label: 'מיקום ממוצע, סניף שלישי',
    definition: 'מיקום ממוצע בחיפוש "קצביה" + שם העיר, לפי Google Search Console.',
    source: 'tahana-local-seo-progress-2026-10-18.html.',
  },
  butcherNonBrand: {
    value: '+34%',
    label: 'קליקים לא-ממותגים מגוגל',
    definition: 'קליקים מחיפושים שלא כוללים את שם הרשת, לפני ואחרי.',
    source: 'tahana-seo-progress-2026-11-09.html.',
  },
  butcherMedia: {
    value: '-72%',
    label: 'משקל המדיה בדף הבית',
    definition: 'הסרטון והתמונה הראשית של דף הבית ירדו מ-47MB ל-13MB.',
    source: 'tahana-dashboard/lib/worklog.ts.',
  },
  // AI store assistants
  aiCatalogSize: {
    value: '1,645',
    label: 'מוצרים שהעוזר מכיר',
    definition: 'גודל הקטלוג שעוזר החיפוש AI עובד עליו בחנות יין ומשקאות, בדסקטופ ובמובייל.',
    source: 'hamesameach/PROJECT-LOG.md.',
  },
  aiPetQa: {
    value: '30/30',
    label: 'תשובות תקינות בבדיקת איכות',
    definition: 'בדיקת איכות של עוזר החיפוש בחנות לחיות מחמד: 30 שאלות, 30 תשובות בלי שגיאה, 77% מהן עם מוצר מתאים.',
    source: 'peteat.co.il/bot/docs/quality-report.md.',
  },
  aiPetSpeed: {
    value: '3.3 שנ׳',
    label: 'זמן תשובה ממוצע',
    definition: 'זמן תשובה ממוצע בבדיקת האיכות של עוזר החיפוש בחנות לחיות מחמד.',
    source: 'peteat.co.il/bot/docs/quality-report.md.',
  },
  aiFilterValues: {
    value: '10,067',
    label: 'ערכי סינון שהעשרנו',
    definition: 'ערכי מאפיינים שנוספו ל-1,673 מוצרים כדי לאפשר סינון עמוק בחנות.',
    source: 'hamesameach/PROJECT-LOG.md, Slice 6.',
  },
  // B2B quoting system (professional kitchen equipment importer)
  quoteSteps: {
    value: '5',
    label: 'שלבים מבחירת מוצר להצעת מחיר',
    definition: 'קונפיגורטור "בנו בעצמכם" בחמישה שלבים שמסתיים בהצעת מחיר PDF בעברית.',
    source: 'unox-catalog (configurator + quote system). No before/after metric yet.',
  },
  // Roastery operations systems
  roasteryInventory: {
    value: '1,116',
    label: 'מוצרים במערכת מלאי',
    definition: 'אפליקציית מלאי שנבנתה מעל החנות הקיימת, בלי מנוי לאפליקציה חיצונית.',
    source: 'sterns/CLAUDE.md.',
  },
  // B2B catalog + AI product imagery
  catalogProducts: {
    value: '2,184',
    label: 'מוצרים בקטלוג',
    definition: 'מוצרים בקטלוג B2B למוצרי פרסום ממותגים.',
    source: 'bambalik/site/CLAUDE.md.',
  },
  catalogAiVariants: {
    value: '~950',
    label: 'מוצרים עם וריאציות צבע ב-AI',
    definition: 'מוצרים שקיבלו תמונות סטודיו ווריאציות צבע שהופקו ב-AI.',
    source: 'bambalik/site/CLAUDE.md.',
  },
  catalogRedirects: {
    value: '61/61',
    label: 'הפניות 301 בהגירה',
    definition: 'כל הכתובות החשובות מהאתר הישן הופנו לכתובות החדשות.',
    source: 'bambalik LAUNCH_CHECKLIST.md.',
  },
  usCatalog: {
    value: '4,153',
    label: 'מוצרים בקטלוג בארה״ב',
    definition: 'קטלוג רהיטים שנבנה ויובא אוטומטית לחנות של לקוח בארה״ב.',
    source: 'malka/data/catalog.json.',
  },
} satisfies Record<string, Fact>;

export type FactKey = keyof typeof facts;
export type CaseMetricKey = keyof typeof caseMetrics;

/** Facts we show in the site-wide "numbers" strip, in order. */
export const headlineFacts: FactKey[] = [
  'yearsGoogle',
  'clientsServed',
  'smartLandingBusinesses',
  'aiAssistantsLive',
];

/* ------------------------------------------------------------------ */
/* Before → after pairs for animated visuals (homepage case stories).  */
/* Same sources as the caseMetrics above; the visuals animate `from`   */
/* to `to`. No money amounts, ever.                                    */
/* ------------------------------------------------------------------ */

export interface BeforeAfter {
  from: number;
  to: number;
  /** Decimal places to show while animating. */
  decimals?: number;
  /** Printed after the number, e.g. "%". */
  unit?: string;
  /** Length of each comparison window, as displayed. */
  period?: string;
  label: string;
  definition: string;
  /** Internal: where the number comes from. NEVER rendered. */
  source: string;
}

export const beforeAfter = {
  chimneyLeads: {
    from: 8,
    to: 30,
    period: '12 ימים',
    label: 'פניות מגוגל',
    definition: caseMetrics.chimneyLeads.definition,
    source: caseMetrics.chimneyLeads.source,
  },
  chimneyCallRate: {
    from: 1.3,
    to: 7.7,
    decimals: 1,
    unit: '%',
    label: 'מהמבקרים בדף חייגו',
    definition: caseMetrics.chimneyCallRate.definition,
    source: caseMetrics.chimneyCallRate.source,
  },
  butcherKiryatOno: {
    from: 10.7,
    to: 3.8,
    decimals: 1,
    period: '9 ימים',
    label: 'מיקום ממוצע בגוגל',
    definition: caseMetrics.butcherKiryatOno.definition,
    source: caseMetrics.butcherKiryatOno.source,
  },
  butcherHodHasharon: {
    from: 6.7,
    to: 3.8,
    decimals: 1,
    label: 'מיקום ממוצע, סניף נוסף',
    definition: caseMetrics.butcherHodHasharon.definition,
    source: caseMetrics.butcherHodHasharon.source,
  },
  butcherRamatHasharon: {
    from: 8.1,
    to: 3.7,
    decimals: 1,
    label: 'מיקום ממוצע, סניף שלישי',
    definition: caseMetrics.butcherRamatHasharon.definition,
    source: caseMetrics.butcherRamatHasharon.source,
  },
  coffeeShoppingDay: {
    from: 1,
    to: 7,
    label: 'הכנסה יומית, יום רגיל מול יום מבצע',
    definition: caseMetrics.coffeeShoppingDay.definition,
    source: caseMetrics.coffeeShoppingDay.source,
  },
} satisfies Record<string, BeforeAfter>;
