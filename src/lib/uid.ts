/**
 * Per-process counter for SVG ids (gradients, clip paths) so several copies
 * of the same component on one page never share an id. Deterministic per build.
 */
let n = 0;
export function uid(prefix = 'u'): string {
  n = (n + 1) % 1_000_000;
  return `${prefix}-${n.toString(36)}`;
}
