import type { PillarKey } from '../data/services';

/** Blog category → realistic blade still (no stock photos). */
export const artFor = (cat: string): PillarKey =>
  /google|ads|גוגל|פרסום|meta/i.test(cat) ? 'ads'
  : /seo|תוכן|אורגני/i.test(cat) ? 'organic'
  : /flashy|פלאשי|מועדון|דיוור|שימור/i.test(cat) ? 'retention'
  : 'build';
