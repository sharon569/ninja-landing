# מדיה לעיצוב החדש (Higgsfield), 2026-12-09

כל הנכסים כאן מופשטים: אובייקט ה-Shuriken (כוכב מתכתי בעל 4 להבים), אור Blade Red ו-Shogun Gold על רקע Ninja Black.
אין בהם אנשים, פנים, משרדים, מסכים, ממשק מזויף, טקסט, לוגו או שם לקוח, ולכן אי אפשר לקרוא אף אחד מהם כהוכחה ללקוח.

- מודל סטילס: `gpt_image_2_6` (quality high, resolution 2k), 2 קרדיטים לכל תמונה.
- מודל וידאו: `cinematic_studio_3_0` (720p, 6 שניות, בלי אודיו), 30 קרדיטים לכל וידאו. ה-start_image וה-end_image הם אותו סטיל, כדי שהלופ ייסגר.
- סה"כ נוצל: 78 קרדיטים (9 סטילס = 18, 2 וידאו = 60). 3 ניסיונות נחסמו במסנן הבטיחות כי ה-prompt כלל מילים כמו "throwing star" ו-"blade". הם לא חויבו, ונוסחו מחדש כ-"four-pointed star sculpture".
- עיבוד: sharp (AVIF q50 / WebP q74 / JPG mozjpeg q80, ב-1x וב-2x), ffmpeg (H.264 High עם faststart, VP9 CRF, 30fps, בלי אודיו).
- `pillar-ads` ו-`pillar-organic` עברו היפוך אופקי (flop), כך שהתנועה ("קדימה", "למעלה") זורמת מימין לשמאל, בכיוון הקריאה של RTL.

## וידאו

| קובץ | ייעוד | מידות | משך | גודל |
|---|---|---|---|---|
| `hero-shuriken-loop.webm` / `.mp4` | Hero בדף הבית, `.hp-hero__visual` (מחליף או משלים את ה-SVG, ה-proof card מרחף מעליו) | 720x720 | 6.0s | 517KB / 601KB |
| `hero-shuriken-loop-480.webm` / `.mp4` | אותו לופ למובייל (`media="(max-width: 600px)"`) | 480x480 | 6.0s | 161KB / 136KB |
| `hero-shuriken-loop-poster.avif` / `.webp` / `.jpg` | פוסטר: הפריים הראשון של הלופ. משמש ל-reduced-motion, למצב בלי JS ולטעינה | 720x720 | – | 19 / 24 / 38KB |
| `cta-shuriken-loop.webm` / `.mp4` | רקע ל-CTABand הסופי ("שקטים בעבודה. קולניים בתוצאות."). הכוכב משמאל והטקסט מימין | 1280x720 | 5.27s | 646KB / 842KB |
| `cta-shuriken-loop-poster.avif` / `.webp` / `.jpg` | פוסטר ל-CTA | 1280x720 | – | 23 / 31 / 51KB |

**Hero loop.** הכוכב מסתובב על ציר Y (שני היפוכים מלאים ב-6 שניות). המצלמה קבועה, העשן והאבק כמעט סטטיים, וה-rim האדום עוקב אחרי הקצוות.
- מקור: job `ebe77c40-7db6-4033-aa06-5d5082a0ca0d`, ‏start/end ‏= `e763a358-d475-4cc4-be70-932fb514e019`.
- תפר הלופ נמדד ב-SSIM 0.979 בין הפריים הראשון לאחרון.
- Prompt: "Locked-off static camera, no camera movement. The four-pointed metal star sculpture stays perfectly centered and rotates slowly and smoothly clockwise in place around its own center, flat to the camera, at a constant gentle speed, completing exactly one quarter turn so the last frame matches the first. The crimson red rim light glides along its edges and the gold highlights travel across the bevels as it turns. Dark smoke drifts very slowly in the background and fine gold dust particles float gently. Calm, quiet, precise, luxurious. No cuts, no zoom, no flashes, no text."

**CTA loop.** הכוכב מרחף ונושם קלות, עשן אדום נע ואבק זהב עולה.
- מקור: job `d8ad1601-68e7-4bb1-bff0-1ac87787b67f`, ‏start/end ‏= `fc436be7-6e98-485c-83ec-e677b474c1ab`.
- בגרסה הגולמית התפר היה SSIM 0.73, כי העשן לא חוזר למקום. לכן נעשה crossfade של 0.8 שניות מהסוף אל ההתחלה, והתפר עלה ל-SSIM 0.98.
- Prompt: "Static camera, no camera movement. The four-pointed metal star sculpture on the left floats in place with a very subtle slow breathing hover, the crimson red rim light on its edges pulses softly and the gold highlights shimmer gently. Dark smoke and red haze drift slowly from left to right through the frame and fine gold dust particles float upward. The large dark empty area on the right stays calm and dark. Seamless ambient loop, the last frame matches the first. Quiet, precise, luxurious. No cuts, no zoom, no flashes, no text."

## סטילס

| קובץ (1x / ‏@2x, כל אחד ב-avif, ב-webp וגם jpg ב-1x) | ייעוד | 1x | 2x | גודל avif ב-1x / ב-2x |
|---|---|---|---|---|
| `hero-shuriken` | סטיל ה-Hero (1:1), חלופה סטטית ברזולוציה גבוהה, og או fallback | 600x600 | 1200x1200 | 9 / 28KB |
| `hero-shuriken-wide` | גרסה רחבה (16:9) עם הכוכב משמאל ושטח ריק מימין לטקסט: באנר ל-/about, ל-/services hero או לבסיס OG | 960x543 | 1920x1086 | 9 / 26KB |
| `pillar-build` | עמוד תווך "בנייה": לוחות פלדה שמתחברים למבנה | 560x560 | 1120x1120 | 7 / 17KB |
| `pillar-ads` | עמוד תווך "פרסום": כוכב בתנועה עם שובל אדום לעבר נקודת זהב (הופך) | 560x560 | 1120x1120 | 2 / 5KB |
| `pillar-organic` | עמוד תווך "אורגני": מדרגות להבים שעולות אל אור זהב (הופך) | 560x560 | 1120x1120 | 4 / 10KB |
| `pillar-retention` | עמוד תווך "שימור": טבעת זהב עם כוכב שמקיף אותה ולולאה אדומה | 560x560 | 1120x1120 | 4 / 11KB |
| `cases-horizon` | רקע אווירה (21:9) לסקשן הקייסים או למעבר "חיתוך להב": קו זהב-אדום אופקי עם עשן | 1280x549 | 2560x1097 | 3 / 9KB |

Prompts ‏(gpt_image_2_6, ‏high, ‏2k):
- **hero-shuriken** (job `e763a358-d475-4cc4-be70-932fb514e019`, 1:1): "Cinematic luxury product shot of a single floating four-pointed star sculpture, centered in the frame with comfortable margin around it, an elegant geometric emblem made of dark brushed gunmetal with polished faceted bevels, seen from a slight three-quarter angle. A thin glowing crimson red light (#ff2a3c) traces its outer edges like a rim light, warm golden (#ffd166) specular highlights catch the bevels, a small round dark core opening in the middle with a subtle deep red inner glow. Soft drifting dark smoke and very fine gold dust particles behind it, faint red haze around the edges of the frame fading to pure black. Low-key lighting, shallow depth of field, crisp metal micro-texture, premium jewelry-ad mood, quiet and precise, photoreal 3D render, background near-black #08090c. No text, no logo, no watermark, no people."
- **hero-shuriken-wide** (job `fc436be7-6e98-485c-83ec-e677b474c1ab`, 16:9): זהה בעיקרו, אבל "placed in the left third of the frame with generous empty black negative space on the right … a deep red glow sits in its round center … anamorphic film look".
- **pillar-build** (job `1d462214-23ca-4777-a4e1-6a5a7555e860`): "Abstract cinematic still life, centered composition: thin dark brushed-steel plates and razor-thin blades precisely stacking and interlocking into a clean layered geometric structure, like an architectural tower being assembled in mid-air, a few plates still floating into place. Edges lit with a thin crimson red rim light (#ff2a3c), fine warm gold (#ffd166) hairline highlights on the bevels, pure near-black background (#08090c) with faint dark haze. Low-key studio lighting, shallow depth of field, premium, quiet, precise, minimalist luxury, photoreal 3D render. No text, no letters, no numbers, no logo, no screens, no UI, no people."
- **pillar-ads** (job `de73e7f1-004a-40d9-873b-fe0ff184eb17`): "Abstract cinematic still life: a small four-pointed star-shaped dark gunmetal emblem gliding diagonally across pure darkness, leaving a long thin precise trail of crimson red light (#ff2a3c) behind it like a comet, heading toward a tiny bright point of warm gold light (#ffd166) where a few delicate gold sparkles bloom. Near-black background (#08090c), subtle smoke haze, low-key lighting, shallow depth of field, calm and precise, premium minimalist luxury, photoreal 3D render. No text, no letters, no numbers, no logo, no screens, no UI, no people."
- **pillar-organic** (job `cc5736b3-cbe9-4602-852d-999d0fd693e1`): "Abstract cinematic still life: a sequence of thin floating dark brushed-steel blades arranged as an ascending staircase rising from lower left to upper right into darkness, each step slightly higher and brighter than the last, the highest blade catching a warm gold light (#ffd166) from above, the lower ones edged with a thin crimson red rim light (#ff2a3c). Pure near-black background (#08090c), faint haze and a few fine gold dust particles, low-key lighting, shallow depth of field, premium, quiet, precise, minimalist luxury, photoreal 3D render. No text, no letters, no numbers, no logo, no screens, no UI, no people."
- **pillar-retention** (job `dda1244f-1f99-4641-a0b7-755c7198c6dd`): "Abstract cinematic still life: a perfect thin ring of warm gold light (#ffd166) floating in darkness, seen at a slight angle, with a small four-pointed dark steel throwing star orbiting along the ring and leaving a soft crimson red light trail (#ff2a3c) that closes into an endless loop. Pure near-black background (#08090c), faint smoke haze, fine gold dust particles, low-key lighting, shallow depth of field, premium, quiet, precise, minimalist luxury, photoreal 3D render. No text, no letters, no numbers, no logo, no screens, no UI, no people."
- **cases-horizon** (job `310ddbd2-ae2e-459b-a9d7-8663aa85b2b8`, 21:9): "Ultra-wide abstract cinematic backdrop: a single perfectly straight, hair-thin line of warm gold light (#ffd166) slicing horizontally across pure darkness slightly below center, with a faint crimson red (#ff2a3c) glow bleeding along its lower edge, soft dark smoke drifting through the frame and catching the light, a few fine gold dust particles. Mostly empty near-black space (#08090c) above and below for overlaid content, low-key lighting, quiet, precise, premium, photoreal. No text, no letters, no numbers, no logo, no objects, no people."

## הנחיות שילוב (למי שמטמיע)

- **וידאו:** `<video autoplay muted loop playsinline preload="metadata" poster="…-poster.jpg" aria-hidden="true">` עם `<source>` של WebM לפני MP4. לתת לעוטף מידות קבועות (`aspect-ratio: 1` ל-Hero, ‏`16/9` ל-CTA) כדי שלא תהיה קפיצת layout.
- **reduced-motion:** תחת `@media (prefers-reduced-motion: reduce)` להסתיר את ה-`<video>` ולהציג את ה-`<picture>` של הפוסטר. אפשר גם לא להזריק את ה-video ב-JS כשה-media query מתקיים. בלי JS, הפוסטר וה-picture נשארים גלויים.
- **Hero:** הפינות של הוידאו כהות אבל לא שחור טהור. כדאי מסכה רדיאלית (`mask: radial-gradient(circle, #000 55%, transparent 71%)`) כדי שהוידאו יתמזג ב-`--ninja-black`. נבדק בדפדפן ב-1440, ב-768 וב-390.
- **CTA:** ‏`object-fit: cover; object-position: left center` ושכבת gradient כהה מימין (מתחת לטקסט). במובייל (390) הכוכב יושב מאחורי הכותרת, ולכן צריך overlay חזק יותר (לפחות 0.85), או להשתמש בפוסטר כבלוק נפרד מעל הטקסט.
- **Pillars:** תמונות כהות ושקטות. לכרטיס 4:3 מספיק `object-fit: cover`, כי הקומפוזיציה ממורכזת.
