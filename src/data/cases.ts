/**
 * cases.ts — real, anonymized case studies.
 *
 * Every case comes from docs/redesign/portfolio-inventory (heroCases) and
 * follows the site rules:
 *  - no client names, logos or quotes; industry + place only
 *  - no money amounts; ratios, percentages, counts, rankings only
 *  - every number is pulled from src/data/brand-facts.ts (caseMetrics)
 *
 * Internal source notes live in code comments and in brand-facts `source`
 * fields. They are never rendered.
 */
import { caseMetrics as m, type Fact } from './brand-facts';

export interface CaseStudy {
  slug: string;
  /** Short tag line: discipline · industry */
  industry: string;
  /** Anonymized client description (industry + place). */
  client: string;
  market: 'ישראל' | 'ארה״ב';
  headline: string;
  summary: string;
  challenge: string;
  /** What we did — ordered steps. */
  approach: string[];
  /** The one big number. */
  bigNumber: Fact;
  /** Supporting numbers. */
  supporting: Fact[];
  /** Honest caveat shown under the numbers, when needed. */
  note?: string;
  /** Service slugs (src/data/services.ts). */
  services: string[];
}

export const cases: Record<string, CaseStudy> = {
  // Source: Chimney Panda (Boston, MA). chimney-panda-lp-report-2026-11-18.html
  // + chimney-panda-focus-report-2026-11-19.html. Spend rose between periods,
  // so we only show ratios.
  'chimney-boston-landing': {
    slug: 'chimney-boston-landing',
    industry: 'דף נחיתה · Google Ads · ארה״ב',
    client: 'חברת ארובות בבוסטון',
    market: 'ארה״ב',
    headline: 'דף אחד, פי 3.75 פניות: חברת ארובות בבוסטון',
    summary: 'החלפנו את האתר הכללי בדף נחיתה שבנוי לכל שירות ובנינו מחדש את מבנה החיפוש בגוגל. תוך 12 יום הפניות עלו פי 3.75, והעלות לפנייה ירדה כמעט בחצי.',
    challenge: 'התנועה מגוגל נחתה על אתר כללי. מי שחיפש ניקוי ארובה או תיקון דחוף קיבל עמוד בית עם הכול, בלי מחיר, בלי דרך מהירה להתקשר ובלי הוכחה שהעבודה נעשית טוב. רוב המבקרים יצאו בלי לפנות.',
    approach: [
      'בנינו דף נחיתה נפרד לכל שירות, עם טווח המחיר כבר בראש הדף, כדי שהגולש יודע למה לצפות לפני שהוא מתקשר.',
      'הוספנו בדיקה קצרה של "איפה הבעיה", תמונות לפני ואחרי מעבודות אמיתיות וכפתור חיוג שנשאר על המסך.',
      'פיצלנו את קמפייני החיפוש לפי שירות, כך שכל חיפוש מגיע לדף שעונה עליו.',
      'אחרי שבועיים עצרנו את מילות החיפוש שהוציאו כסף בלי להביא פניות, והעברנו את התקציב למה שעבד.',
    ],
    bigNumber: m.chimneyLeads,
    supporting: [m.chimneyCpl, m.chimneyCallRate],
    note: 'ההוצאה הכוללת השתנתה בין התקופות, ולכן אנחנו מציגים יחסים ולא סכומים.',
    services: ['landing-pages', 'google-ads', 'tracking'],
  },

  // Source: Smart Landing Pages platform (11 tenants). lpusa-performance-report-2026-06-06.html,
  // lpusa-audit-2026-08-26.html. Do NOT mention internal optimization tooling by name.
  'dynamic-landing-platform-usa': {
    slug: 'dynamic-landing-platform-usa',
    industry: 'דפי נחיתה דינמיים · מדידה · ארה״ב',
    client: 'עסקי שירות בארה״ב: מנעולנים, ארובות, גגות ודלתות מוסך',
    market: 'ארה״ב',
    headline: 'לא דף נחיתה, מערכת: 11 עסקי שירות על דף שמשתנה לפי הגולש',
    summary: 'בנינו פלטפורמה אחת שמגישה לכל גולש דף שמתאים לשכונה שלו, למה שחיפש ולסוג השירות. היום 11 עסקי שירות בארה״ב רצים עליה, והמדידה שלה חשפה המרות שנספרו פעמיים.',
    challenge: 'עסקי שירות מקומיים מתחרים על אותן מילות חיפוש, ובדרך כלל כל הגולשים מקבלים את אותו הדף. מי שנתקע עם רכב נעול בשכונה מסוימת רוצה לראות שמגיעים אליו ומהר. בנוסף, ההמרות שדווחו לגוגל לא תאמו את מספר השיחות האמיתי.',
    approach: [
      'בנינו פלטפורמה אחת שכל עסק מקבל בה דף משלו, עם כותרת, תמונה ומסרים שמשתנים לפי האזור, השכונה וכוונת החיפוש.',
      'חיברנו את השיחות והטפסים חזרה לגוגל אדס, כך שהבידינג לומד מפניות אמיתיות ולא מקליקים.',
      'עשינו אודיט מדידה ומצאנו ספירה כפולה של המרות. תיקנו אותה, כדי שהעלות לפנייה שמוצגת תהיה העלות האמיתית.',
      'אנחנו מריצים ניסויים על חלקי הדף ומשאירים רק את מה שמשפר את שיעור הפניות.',
    ],
    bigNumber: m.locksmithPageCr,
    supporting: [m.locksmithInflation],
    note: 'הנתונים מגיעים מחברת מנעולנים אחת על הפלטפורמה. העסקים האחרים בשלבים שונים של הרצה.',
    services: ['landing-pages', 'tracking', 'google-ads', 'business-systems'],
  },

  // Source: Sapore by AVA. _report_2026-11-08_shopil_final, _report_2026-11-26_bf,
  // _report_2026-10_promos, דוח-עבודה-אוקטובר-2026.md. Money omitted by rule.
  'coffee-store-growth': {
    slug: 'coffee-store-growth',
    industry: 'איקומרס · קפה · ישראל',
    client: 'חנות אונליין לקפה ומכונות קפה',
    market: 'ישראל',
    headline: 'פי 7 הכנסה ביום מבצע: חנות קפה אונליין',
    summary: 'אנחנו מנהלים לחנות את כל הצינור: האתר, המבצעים, Google Ads, הדיוור ב-Flashy והדוחות. בימי מבצע ההכנסה היומית קפצה פי 7, ובבלאק פריידי ההזמנות ביממה עלו פי 7.',
    challenge: 'חנות WooCommerce עם קהל נאמן, אבל בלי מנגנון קבוע של מבצעים, דיוור ומדידה. כל קמפיין נבנה מאפס, ולא היה ברור מה באמת הביא את המכירות.',
    approach: [
      'ניהול שוטף של האתר: קטלוג, סינון מוצרים ודפי מבצע שעולים מהר.',
      'פתיחה מחדש של חשבון Google Ads עם מדידת רכישות שכוללת את ערך ההזמנה, ושיפור של פיד המוצרים.',
      'לוח מבצעים שנתי, כשכל מבצע יוצא יחד במודעות, באתר, במייל וב-SMS.',
      'דוח ממותג אחרי כל מבצע, עם גרף מכירות יומי שמסמן את ימי הדיוור.',
    ],
    bigNumber: m.coffeeShoppingDay,
    supporting: [m.coffeeBfOrders, m.coffeeBfRevenue, m.coffeeEmailPurchases],
    services: ['ecommerce', 'google-ads', 'plashi', 'web-build'],
  },

  // Source: הטחנה (meat-shop.co.il). tahana-local-seo-progress-2026-10-18.html,
  // tahana-seo-progress-2026-11-09.html, tahana-dashboard/lib/worklog.ts.
  // Meta results weak — not used. Branch count 10 per Sharon 2026-12-08.
  'butcher-chain-10-branches': {
    slug: 'butcher-chain-10-branches',
    industry: 'SEO מקומי · אתרים · ישראל',
    client: 'רשת קצביות עם 10 סניפים',
    market: 'ישראל',
    headline: 'רשת קצביות עם 10 סניפים: ממקום 10.7 למקום 3.8 בגוגל תוך 9 ימים',
    summary: 'בנינו תבנית חדשה לכל אתרי הסניפים, עשינו SEO מקומי לכל סניף ובנינו לבעלים דשבורד שעונה בחצי דקה על השאלה "אנחנו עולים בגוגל?". סניף אחד עלה ממקום 10.7 למקום 3.8 תוך 9 ימים.',
    challenge: 'עשרה סניפים, עשרה אתרים, ותבנית ישנה וכבדה. כל סניף נאבק לבד על החיפושים המקומיים שלו, והבעלים לא ידעו אם ההשקעה בגוגל מזיזה משהו.',
    approach: [
      'בנינו תבנית חדשה והעלינו אותה לכל אתרי הסניפים באותו יום.',
      'הורדנו את משקל המדיה בדף הבית כמעט בשלושה רבעים, כדי שהאתר ייטען מהר גם בנייד.',
      'עשינו SEO מקומי לכל סניף: דף ייעודי, מילות חיפוש לפי עיר ושכונה, ונתונים מובנים שגוגל מבין.',
      'בנינו לבעלים דשבורד שמראה את המיקומים, הקליקים והמגמה, בלי להיכנס לכלים של גוגל.',
      'בנינו עוזר AI שמכיר את המלאי והמתכונים ועונה לגולשים כמו קצב.',
    ],
    bigNumber: m.butcherKiryatOno,
    supporting: [m.butcherHodHasharon, m.butcherRamatHasharon, m.butcherNonBrand, m.butcherMedia],
    services: ['seo', 'web-build', 'business-systems', 'ai-assistants'],
  },

  // Source: המשמח (hamesameach/PROJECT-LOG.md), Peteat (bot/docs/quality-report.md),
  // Jura (samp-bot/PROJECT_STATUS.md). No conversion data for the assistants yet.
  'ai-store-assistants': {
    slug: 'ai-store-assistants',
    industry: 'עוזרי AI · איקומרס · ישראל',
    client: 'חנות יין ומשקאות, חנות לחיות מחמד ויבואן מכונות קפה',
    market: 'ישראל',
    headline: 'חיפוש שמבין מה הלקוח רוצה: עוזרי AI בשלוש חנויות אונליין',
    summary: 'הטמענו עוזרי חיפוש ומכירה מבוססי AI בשלוש חנויות. הגולש כותב מה הוא צריך במילים שלו ומקבל מוצרים מתאימים מהקטלוג. בבדיקת איכות על 30 שאלות, כל 30 התשובות היו תקינות.',
    challenge: 'חיפוש רגיל באתר מחפש מילים, לא כוונה. מי שכותב "מתנה לחובב וויסקי עד גיל 30" או "אוכל לכלב עם בטן רגישה" מקבל רשימה ריקה או לא רלוונטית, ויוצא מהחנות.',
    approach: [
      'חיברנו את העוזר לקטלוג החי של כל חנות, כך שהוא ממליץ רק על מוצרים שקיימים במלאי.',
      'בחנות היין והמשקאות העשרנו את המאפיינים של 1,673 מוצרים, כדי שגם הסינון הרגיל יעבוד לעומק.',
      'אצל יבואן מכונות הקפה העוזר עונה גם על שאלות שירות ותחזוקה, מתוך מסמכי ידע של היבואן.',
      'בדקנו כל עוזר מול עשרות שאלות אמיתיות לפני העלייה לאוויר, ומדדנו דיוק וזמן תשובה.',
      'הכול נבנה כתוסף עם מתג כיבוי לכל פיצ׳ר, בלי לבנות את החנות מחדש.',
    ],
    bigNumber: m.aiPetQa,
    supporting: [m.aiPetSpeed, m.aiCatalogSize, m.aiFilterValues],
    note: 'עוד אין לנו נתוני המרה מהעוזרים. כשיהיו, נפרסם אותם כאן.',
    services: ['ai-assistants', 'ecommerce', 'loyalty'],
  },

  // Source: י.פפר / UNOX importer (unox-catalog). Capability case — no
  // "after" metrics yet; do not invent time-saved numbers.
  'b2b-quote-configurator': {
    slug: 'b2b-quote-configurator',
    industry: 'מערכות עסקיות · B2B · ישראל',
    client: 'יבואן ציוד מקצועי למטבחים',
    market: 'ישראל',
    headline: 'מקובץ Word להצעת מחיר בחמישה שלבים: קונפיגורטור ליבואן B2B',
    summary: 'בנינו ליבואן ציוד מטבח מקצועי אתר עם קונפיגורטור "בנו בעצמכם" ומערכת הצעות מחיר שמפיקה PDF בעברית ושולחת לאישור המנהל בקישור. המערכת החליפה את קובץ ה-Word של מנהל המכירות.',
    challenge: 'הלקוחות של היבואן הם מסעדות, מלונות ומטבחים מוסדיים. כל פנייה הפכה לשיחה ארוכה ולהצעת מחיר שנבנתה ידנית ב-Word, וכל שינוי במחירון חייב לעדכן הצעות ישנות.',
    approach: [
      'בנינו קונפיגורטור בחמישה שלבים שמוביל את הלקוח מסוג המטבח ועד הדגם והאביזרים.',
      'בנינו מערכת הצעות מחיר: מנהל המכירות בוחר מוצרים, המערכת מפיקה PDF מעוצב בעברית ושולחת למנהל לאישור בקישור.',
      'הקמנו תשתית מדידה מלאה: פיד מוצרים לגוגל, המרות של טופס, טלפון ו-WhatsApp, ורימרקטינג דינמי.',
      'הכנו בסיס SEO למונחי המקצוע, כדי למדוד את השינוי לאורך זמן.',
    ],
    bigNumber: m.quoteSteps,
    supporting: [],
    note: 'זה קייס של יכולת. אנחנו מודדים עכשיו את זמן הכנת ההצעה לפני ואחרי, ונעדכן כשיהיו נתונים.',
    services: ['business-systems', 'web-build', 'tracking'],
  },

  // Source: קפה רות (ruth/docs/picking-roasting-app-brief.md) + שטרנ'ס (sterns/CLAUDE.md).
  // Replaces the old /work/ruth-coffee page (301 in astro.config.mjs).
  'roastery-operations': {
    slug: 'roastery-operations',
    industry: 'מערכות תפעול · Shopify · ישראל',
    client: 'שני בתי קלייה ישראליים',
    market: 'ישראל',
    headline: 'מההזמנה לקלייה בלחיצה: מערכות ליקוט ומלאי לבתי קלייה',
    summary: 'בנינו לשני בתי קלייה מערכות תפעול מעל החנות שכבר הייתה להם, בלי מנויים לאפליקציות. אצל אחד המערכת מחשבת לבד מה לקלות ומדפיסה את כל ההזמנות בבת אחת. אצל השני יש ליקוט, משלוחים ואפליקציית מלאי ל-1,116 מוצרים.',
    challenge: 'בית קלייה עובד בבוקר: קולים, אורזים ושולחים. אצל אחד הלקוחות כל הזמנה הודפסה לבד, ואת כמויות הקלייה חישבו ביד מתוך רשימת ההזמנות. אצל השני הליקוט, החלפת פריט חסר ושטרי המשלוח נעשו בכמה מסכים שונים.',
    approach: [
      'מערכת קלייה: מחשבת תוכנית קלייה מתוך ההזמנות הפתוחות ומפיקה דוח מכירות יומי.',
      'הדפסה מרוכזת של כל ההזמנות במקום הזמנה אחרי הזמנה.',
      'מערכת ליקוט: החלפת פריט חסר בתוך ההזמנה, שטר משלוח והדפסה שקטה מהמחסן.',
      'אפליקציית מלאי שנשמרת בתוך החנות עצמה, בלי עלות חודשית לאפליקציה חיצונית.',
    ],
    bigNumber: m.roasteryInventory,
    supporting: [],
    note: 'עוד לא מדדנו כמה זמן נחסך בכל בוקר. זה הנתון הבא שאנחנו אוספים.',
    services: ['business-systems', 'ecommerce'],
  },

  // Source: Bambalik (bambalik/site/CLAUDE.md, LAUNCH_CHECKLIST.md) + Malka Luxe
  // (malka/data/catalog.json). Site not launched yet -> production numbers only.
  'b2b-catalog-ai-studio': {
    slug: 'b2b-catalog-ai-studio',
    industry: 'מיתוג · קטלוג · תמונות AI',
    client: 'חברת מוצרי פרסום ממותגים, וחנות רהיטים בארה״ב',
    market: 'ישראל',
    headline: 'קטלוג של ⁦2,000+⁩ מוצרים, כל אחד עם תמונת סטודיו: מיתוג ואתר B2B',
    summary: 'בנינו לחברת מוצרי פרסום ספר מותג, אתר קטלוג שמוביל להצעת מחיר ותמונת סטודיו לכל מוצר. כ-950 מוצרים קיבלו וריאציות צבע שהופקו ב-AI. את אותה שיטה הפעלנו על קטלוג של 4,153 מוצרים לחנות רהיטים בארה״ב.',
    challenge: 'אלפי מוצרים מספקים שונים, כל אחד עם תמונה באיכות אחרת ובלי אחידות. צילום כל מוצר בכל צבע לא היה אפשרי בזמן ובתקציב, והאתר הישן היה צריך לעבור לכתובות חדשות בלי לאבד את הדירוג בגוגל.',
    approach: [
      'כתבנו ועיצבנו ספר מותג: לוגו, צבעים, טיפוגרפיה ושפה.',
      'הפקנו תמונת סטודיו אחידה לכל מוצר, ווריאציות צבע ב-AI למוצרים שמגיעים בכמה צבעים.',
      'בנינו אתר קטלוג שבו הלקוח מעלה את הלוגו שלו ורואה אותו על המוצר לפני שהוא מבקש הצעת מחיר.',
      'הפנינו כל כתובת חשובה מהאתר הישן לכתובת החדשה, כדי לשמור על הדירוג.',
    ],
    bigNumber: m.catalogProducts,
    supporting: [m.catalogAiVariants, m.catalogRedirects, m.usCatalog],
    note: 'האתר לפני השקה מלאה, ולכן המספרים כאן הם מספרי הפקה ולא תוצאות עסקיות.',
    services: ['design-studio', 'ecommerce', 'photography', 'web-build'],
  },
};

export const caseList: CaseStudy[] = Object.values(cases);

/** Cases that list a given service slug. */
export const casesForService = (slug: string): CaseStudy[] =>
  caseList.filter((c) => c.services.includes(slug));
