"""
Brand book v2 — outlined logo generator.

Builds the NINJA Digital logo files with every letter converted to vector
paths (no <text>, no font dependency), from the same Rubik variable font the
site self-hosts (@fontsource-variable/rubik).

    python scripts/brand-v2/outline-logo.py      # writes SVGs
    node   scripts/brand-v2/render-png.mjs       # rasterizes them to PNG

Outputs -> public/brand/v2/assets/
    ninja-logo-dark.svg      NINJA / DIGITAL + mark, for dark backgrounds
    ninja-logo-light.svg     same, for light backgrounds
    ninja-lockup-he-dark.svg Hebrew lockup  נינג׳ה / דיגיטל + mark
    ninja-lockup-he-light.svg
    ninja-mark-dark.svg      mark only (gold stroke, dark core)
    ninja-mark-light.svg     mark only for light backgrounds (deep-gold stroke)
    ninja-mark-mono-white.svg / ninja-mark-mono-black.svg  one-colour mark

Geometry matches src/components/Shuriken.astro (64-unit grid) and the site
header lockup (mark 42px, NINJA 1.35rem/900/0.12em, DIGITAL 0.7rem/500/0.3em).
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = Path(__file__).resolve().parents[2]
FONTS = ROOT / "node_modules/@fontsource-variable/rubik/files"
OUT = ROOT / "public/brand/v2/assets"
OUT.mkdir(parents=True, exist_ok=True)

LATIN = TTFont(FONTS / "rubik-latin-wght-normal.woff2")
HEBREW = TTFont(FONTS / "rubik-hebrew-wght-normal.woff2")

# Tokens (keep in sync with src/styles/global.css)
BLADE_RED = "#ff2a3c"
MARK_DEEP_RED = "#8b0000"
GOLD = "#ffd166"
GOLD_DEEP = "#a07b00"
CORE = "#0a0a0a"
INK_ON_PAPER = "#0a0a0a"
MUTE_ON_DARK = "#9095a3"   # v2 accessible mute (v1 used #6a6f7c)
MUTE_ON_PAPER = "#5b606c"

MARK_PATH = "M32 4 L38 26 L60 32 L38 38 L32 60 L26 38 L4 32 L26 26 Z"


def text_path(font: TTFont, text: str, size: float, wght: int, tracking_em: float,
              x: float, baseline: float, rtl: bool = False):
    """Return (svg path d, advance width) for `text` laid out from x (left edge)."""
    upm = font["head"].unitsPerEm
    gs = font.getGlyphSet(location={"wght": wght})
    cmap = font.getBestCmap()
    scale = size / upm
    track = tracking_em * size
    chars = list(reversed(text)) if rtl else list(text)
    pen = SVGPathPen(gs, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
    cursor = x
    for i, ch in enumerate(chars):
        name = cmap[ord(ch)]
        g = gs[name]
        g.draw(TransformPen(pen, (scale, 0, 0, -scale, cursor, baseline)))
        cursor += g.width * scale
        if i < len(chars) - 1:
            cursor += track
    return pen.getCommands(), cursor - x


def cap_height(font: TTFont, size: float) -> float:
    os2 = font["OS/2"]
    return getattr(os2, "sCapHeight", 700) * size / font["head"].unitsPerEm


def mark_group(x: float, y: float, s: float, stroke: str, core: str, grad_id: str) -> str:
    """Mark scaled so the 64-grid maps to s units, top-left at (x, y)."""
    k = s / 64
    return (f'<g transform="translate({x:.2f} {y:.2f}) scale({k:.4f})">'
            f'<path d="{MARK_PATH}" fill="url(#{grad_id})" stroke="{stroke}" stroke-width="1.2" stroke-linejoin="round"/>'
            f'<circle cx="32" cy="32" r="4" fill="{core}" stroke="{stroke}" stroke-width="1"/>'
            f'</g>')


def mark_grad(grad_id: str) -> str:
    return (f'<linearGradient id="{grad_id}" x1="0" x2="1" y1="0" y2="1">'
            f'<stop offset="0" stop-color="{BLADE_RED}"/><stop offset="1" stop-color="{MARK_DEEP_RED}"/>'
            f'</linearGradient>')


def svg_doc(w: float, h: float, body: str, defs: str, title: str) -> str:
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.2f} {h:.2f}" '
            f'width="{w:.0f}" height="{h:.0f}" role="img" aria-label="{title}">'
            f'<title>{title}</title><defs>{defs}</defs>{body}</svg>\n')


# ---------------------------------------------------------------------------
# Latin lockup: [NINJA / DIGITAL] [mark]   (mark on the right, as in the RTL site header)
# Units: the mark is 64 tall. Site ratios: mark 42px, NINJA 21.6px, DIGITAL 11.2px, gap 12px.
# ---------------------------------------------------------------------------
M = 64.0
K = M / 42.0
NINJA_SIZE = 21.6 * K
DIGI_SIZE = 11.2 * K
GAP = 12 * K
# Files are tight to the artwork; clearspace is specified in the brand book.


def latin_lockup(theme: str) -> str:
    ninja_cap = cap_height(LATIN, NINJA_SIZE)
    digi_cap = cap_height(LATIN, DIGI_SIZE)
    line_gap = 3 * K + (NINJA_SIZE - ninja_cap) * 0.35
    block_h = ninja_cap + line_gap + digi_cap
    top = (M - block_h) / 2
    ninja_base = top + ninja_cap
    digi_base = ninja_base + line_gap + digi_cap
    d1, w1 = text_path(LATIN, "NINJA", NINJA_SIZE, 900, 0.12, 0, ninja_base)
    d2, w2 = text_path(LATIN, "DIGITAL", DIGI_SIZE, 500, 0.3, 0, digi_base)
    text_w = max(w1, w2)
    mark_x = text_w + GAP
    W = mark_x + M
    if theme == "dark":
        defs = (mark_grad("m") +
                '<linearGradient id="t" x1="0" y1="0" x2="1" y2="1">'
                f'<stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="{GOLD}"/></linearGradient>')
        body = (f'<path d="{d1}" fill="url(#t)"/>'
                f'<path d="{d2}" fill="{MUTE_ON_DARK}"/>'
                + mark_group(mark_x, 0, M, GOLD, CORE, "m"))
    else:
        defs = mark_grad("m")
        body = (f'<path d="{d1}" fill="{INK_ON_PAPER}"/>'
                f'<path d="{d2}" fill="{MUTE_ON_PAPER}"/>'
                + mark_group(mark_x, 0, M, GOLD_DEEP, CORE, "m"))
    return svg_doc(W, M, body, defs, "NINJA Digital")


def hebrew_lockup(theme: str) -> str:
    # Hebrew has no capitals: size by x/ascender height so it sits like the Latin lockup.
    he_size = NINJA_SIZE * 1.12
    sub_size = DIGI_SIZE * 1.15
    asc = 0.72 * he_size     # Rubik Hebrew letter height ~0.72em
    sub_asc = 0.72 * sub_size
    line_gap = 4.5 * K
    block_h = asc + line_gap + sub_asc
    top = (M - block_h) / 2
    base1 = top + asc
    base2 = base1 + line_gap + sub_asc
    # measure first, then right-align both lines against the mark
    _, w1 = text_path(HEBREW, "נינג׳ה", he_size, 900, 0.01, 0, base1, rtl=True)
    _, w2 = text_path(HEBREW, "דיגיטל", sub_size, 500, 0.12, 0, base2, rtl=True)
    text_w = max(w1, w2)
    d1, _ = text_path(HEBREW, "נינג׳ה", he_size, 900, 0.01, text_w - w1, base1, rtl=True)
    d2, _ = text_path(HEBREW, "דיגיטל", sub_size, 500, 0.12, text_w - w2, base2, rtl=True)
    mark_x = text_w + GAP
    W = mark_x + M
    if theme == "dark":
        defs = (mark_grad("m") +
                '<linearGradient id="t" x1="0" y1="0" x2="1" y2="1">'
                f'<stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="{GOLD}"/></linearGradient>')
        body = (f'<path d="{d1}" fill="url(#t)"/><path d="{d2}" fill="{MUTE_ON_DARK}"/>'
                + mark_group(mark_x, 0, M, GOLD, CORE, "m"))
    else:
        defs = mark_grad("m")
        body = (f'<path d="{d1}" fill="{INK_ON_PAPER}"/><path d="{d2}" fill="{MUTE_ON_PAPER}"/>'
                + mark_group(mark_x, 0, M, GOLD_DEEP, CORE, "m"))
    return svg_doc(W, M, body, defs, "נינג׳ה דיגיטל")


def mark_only(theme: str) -> str:
    if theme == "mono-white":
        return svg_doc(64, 64, f'<path d="{MARK_PATH}" fill="#ffffff"/>', "", "NINJA Digital")
    if theme == "mono-black":
        return svg_doc(64, 64, f'<path d="{MARK_PATH}" fill="#000000"/>', "", "NINJA Digital")
    stroke = GOLD if theme == "dark" else GOLD_DEEP
    return svg_doc(64, 64, mark_group(0, 0, 64, stroke, CORE, "m"), mark_grad("m"), "NINJA Digital")


files = {
    "ninja-logo-dark.svg": latin_lockup("dark"),
    "ninja-logo-light.svg": latin_lockup("light"),
    "ninja-lockup-he-dark.svg": hebrew_lockup("dark"),
    "ninja-lockup-he-light.svg": hebrew_lockup("light"),
    "ninja-mark-dark.svg": mark_only("dark"),
    "ninja-mark-light.svg": mark_only("light"),
    "ninja-mark-mono-white.svg": mark_only("mono-white"),
    "ninja-mark-mono-black.svg": mark_only("mono-black"),
}
for name, svg in files.items():
    (OUT / name).write_text(svg, encoding="utf-8")
    assert "<text" not in svg
    print(f"{name:28s} {len(svg.encode()):>6} bytes")
