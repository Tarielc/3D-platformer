"""Painted "floating isles" scene pieces for the UI backgrounds (see export_svgs.py)."""
import math

# palette
DEEP = "#0E2A27"
DEEP2 = "#143834"
INK = "#F6F2E6"
MUTED = "#BFD8CF"
CORAL = "#EF5B48"
CORAL_DARK = "#B8392B"
GOLD = "#FFD36B"
GOLD_DARK = "#C9932A"
HERO_BODY = "#E9E4D6"


class Rand:
    def __init__(self, seed):
        self.s = seed % 2147483647 or 1

    def __call__(self):
        self.s = self.s * 16807 % 2147483647
        return (self.s - 1) / 2147483646

    def between(self, a, b):
        return a + (b - a) * self()


def f(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


def defs(prefix, sky_stops, glow=None, glow_color="#F3FBEF"):
    stops = "".join(f'<stop offset="{o}" stop-color="{c}"></stop>' for o, c in sky_stops)
    out = [f'<linearGradient id="{prefix}sky" x1="0" y1="0" x2="0" y2="1">{stops}</linearGradient>']
    out.append(f'<linearGradient id="{prefix}ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".22"></stop><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"></stop></linearGradient>')
    out.append(f'<filter id="{prefix}blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="28"></feGaussianBlur></filter>')
    out.append(f'<filter id="{prefix}soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"></feGaussianBlur></filter>')
    if glow:
        out.append(f'<radialGradient id="{prefix}glow"><stop offset="0" stop-color="{glow_color}" stop-opacity=".85"></stop><stop offset="1" stop-color="{glow_color}" stop-opacity="0"></stop></radialGradient>')
    return "<defs>" + "".join(out) + "</defs>"


def sky(prefix, w, h, glow=None):
    out = f'<rect width="{w}" height="{h}" fill="url(#{prefix}sky)"></rect>'
    if glow:
        gx, gy, r = glow
        out += f'<circle cx="{gx}" cy="{gy}" r="{r}" fill="url(#{prefix}glow)"></circle>'
    return out


def rays(prefix, xs, h, spread=0.35):
    out = []
    for x, w in xs:
        x2 = x + h * spread
        out.append(f'<polygon points="{f(x)},-10 {f(x + w)},-10 {f(x2 + w * 2.4)},{h} {f(x2)},{h}" fill="url(#{prefix}ray)"></polygon>')
    return "".join(out)


def trees(seed, n, x0, x1, base, hmin, hmax, color, opacity=1.0, wmin=6, wmax=12, canopy=True):
    r = Rand(seed)
    out = [f'<g fill="{color}" opacity="{opacity}">']
    for i in range(n):
        x = x0 + (x1 - x0) * (i + r.between(0.1, 0.9)) / n
        h = r.between(hmin, hmax)
        w = r.between(wmin, wmax)
        top = base - h
        out.append(f'<path d="M{f(x - w / 2)} {f(base)} L{f(x - w * 0.32)} {f(top)} L{f(x + w * 0.32)} {f(top)} L{f(x + w / 2)} {f(base)} Z"></path>')
        if canopy:
            for _ in range(3):
                cr = r.between(w * 2.2, w * 4.2)
                out.append(f'<circle cx="{f(x + r.between(-w * 2.5, w * 2.5))}" cy="{f(top + r.between(-cr * 0.4, cr * 0.8))}" r="{f(cr)}"></circle>')
    out.append("</g>")
    return "".join(out)


def canopy(seed, x0, x1, y, color, rmin=50, rmax=120, n=14):
    r = Rand(seed)
    out = [f'<g fill="{color}">']
    for i in range(n):
        x = x0 + (x1 - x0) * i / max(n - 1, 1) + r.between(-30, 30)
        rr = r.between(rmin, rmax)
        out.append(f'<circle cx="{f(x)}" cy="{f(y + r.between(-rr * 0.6, rr * 0.2))}" r="{f(rr)}"></circle>')
    out.append("</g>")
    return "".join(out)


def mist(prefix, cx, cy, rx, ry, opacity=0.4, color="#E6F4EC"):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{color}" opacity="{opacity}" filter="url(#{prefix}blur)"></ellipse>'


def island(seed, cx, top, w, depth, grass, rock, dark, roots=4, tufts=True):
    """A floating island: grassy cap over a jagged rocky underside lit from the left."""
    r = Rand(seed)
    left, right = cx - w / 2, cx + w / 2
    n = 11
    pts = []
    for i in range(n):
        t = i / (n - 1)
        x = right - t * w + (r.between(-w * 0.03, w * 0.03) if 0 < i < n - 1 else 0)
        bump = math.sin(math.pi * t) ** 1.2
        y = top + 8 + depth * bump * (0.7 + 0.3 * r()) if 0 < i < n - 1 else top + 8
        pts.append((x, y))
    tip = (cx + r.between(-w * 0.08, w * 0.08), top + depth * 1.08)
    pts.insert(n // 2 + 1, tip)
    body = " ".join(f"{f(x)},{f(y)}" for x, y in pts)
    out = [f'<polygon points="{f(left)},{f(top + 8)} {f(right)},{f(top + 8)} {body}" fill="{rock}"></polygon>']
    # shadow plane: right half of the underside
    half = [p for p in pts if p[0] >= tip[0] - 1]
    shade = " ".join(f"{f(x)},{f(y)}" for x, y in half)
    out.append(f'<polygon points="{f(tip[0])},{f(top + 8)} {f(right)},{f(top + 8)} {shade}" fill="{dark}"></polygon>')
    # hanging roots
    for k in range(roots):
        x, y = pts[1 + int(r() * (len(pts) - 2))]
        ln = r.between(20, 30 + depth * 0.5)
        sway = r.between(-12, 12)
        out.append(f'<path d="M{f(x)} {f(y - 4)} q{f(sway)} {f(ln * 0.5)} {f(sway * 0.4)} {f(ln)}" fill="none" stroke="{dark}" stroke-width="{f(r.between(1.5, 3))}" stroke-linecap="round"></path>')
    # grass cap
    out.append(f'<path d="M{f(left - 8)} {f(top + 10)} Q{f(left - 6)} {f(top - 4)} {f(cx)} {f(top - 7)} Q{f(right + 6)} {f(top - 4)} {f(right + 8)} {f(top + 10)} Q{f(cx)} {f(top + 22)} {f(left - 8)} {f(top + 10)} Z" fill="{grass}"></path>')
    out.append(f'<path d="M{f(left)} {f(top + 1)} Q{f(cx)} {f(top - 12)} {f(right - w * 0.3)} {f(top - 3)}" fill="none" stroke="#FFFFFF" stroke-opacity=".18" stroke-width="3" stroke-linecap="round"></path>')
    if tufts:
        for k in range(int(w / 40)):
            x = left + r.between(8, w - 8)
            hgt = r.between(5, 11)
            out.append(f'<path d="M{f(x - 4)} {f(top + 2)} L{f(x - 1)} {f(top - hgt)} L{f(x + 1)} {f(top - hgt * 0.4)} L{f(x + 3)} {f(top - hgt * 0.8)} L{f(x + 5)} {f(top + 2)} Z" fill="{grass}"></path>')
    return "".join(out)


def hero(x, y, s=1.0, jump=0.0, flip=False):
    """Little robot hero with a red scarf. (x, y) is where the feet meet the ground."""
    sx = -s if flip else s
    shadow_r = 16 * s * (1 - min(jump, 40) / 80)
    out = [f'<ellipse cx="{f(x)}" cy="{f(y + 1)}" rx="{f(shadow_r)}" ry="{f(shadow_r * 0.25)}" fill="#000000" opacity=".25"></ellipse>']
    out.append(f'<g transform="translate({f(x)} {f(y - jump)}) scale({f(sx)} {f(s)})">')
    out.append('<rect x="-9" y="-14" width="7" height="14" rx="3" fill="#3B3F5C"></rect><rect x="2" y="-14" width="7" height="14" rx="3" fill="#2C2F47"></rect>')
    out.append(f'<rect x="-13" y="-40" width="26" height="28" rx="10" fill="{HERO_BODY}"></rect>')
    out.append('<path d="M3 -40 h10 v18 a10 10 0 0 1 -10 10 z" fill="#CFC8B6"></path>')
    out.append(f'<path d="M10 -37 q16 -5 26 4 q-12 4 -24 3 z" fill="{CORAL}"></path>')
    out.append(f'<rect x="-13" y="-41" width="26" height="7" rx="3.5" fill="{CORAL}"></rect>')
    out.append('<circle cx="0" cy="-52" r="13" fill="#F1ECDF"></circle>')
    out.append('<path d="M6 -62 a13 13 0 0 1 0 20 a13 13 0 0 0 0 -20z" fill="#D8D1BF"></path>')
    out.append('<rect x="-9" y="-57" width="18" height="9" rx="4.5" fill="#1E3B37"></rect>')
    out.append('<circle cx="-4" cy="-52.5" r="1.9" fill="#8FE3CF"></circle><circle cx="4" cy="-52.5" r="1.9" fill="#8FE3CF"></circle>')
    out.append(f'<line x1="0" y1="-65" x2="0" y2="-72" stroke="#D8D1BF" stroke-width="2"></line><circle cx="0" cy="-73" r="2.8" fill="{GOLD}"></circle>')
    out.append("</g>")
    return "".join(out)


def flag(x, y, s=1.0, color=CORAL):
    return (f'<g transform="translate({f(x)} {f(y)}) scale({f(s)})">'
            f'<ellipse cx="0" cy="1" rx="10" ry="3" fill="#000000" opacity=".2"></ellipse>'
            f'<rect x="-2" y="-70" width="4" height="71" rx="2" fill="{INK}"></rect>'
            f'<path d="M2 -68 Q20 -62 40 -66 Q30 -56 38 -46 Q20 -50 2 -46 Z" fill="{color}"></path>'
            f'<path d="M2 -52 Q20 -54 38 -46 Q20 -50 2 -46 Z" fill="{CORAL_DARK}" opacity=".5"></path>'
            f'<circle cx="0" cy="-71" r="4" fill="{GOLD}"></circle></g>')


def coin(x, y, s=1.0):
    return (f'<g transform="translate({f(x)} {f(y)}) scale({f(s)})">'
            f'<ellipse rx="8" ry="11" fill="{GOLD}" stroke="{GOLD_DARK}" stroke-width="2.5"></ellipse>'
            f'<ellipse cx="-1.5" rx="2.5" ry="6" fill="#FFF0C2"></ellipse></g>')


def coins_on_arc(x0, y0, x1, y1, lift, n, s=1.0, dashed=True):
    out = []
    cx, cy = (x0 + x1) / 2, min(y0, y1) - lift
    if dashed:
        out.append(f'<path d="M{f(x0)} {f(y0)} Q{f(cx)} {f(cy)} {f(x1)} {f(y1)}" fill="none" stroke="{INK}" stroke-opacity=".55" stroke-width="2.5" stroke-dasharray="2 12" stroke-linecap="round"></path>')
    for i in range(1, n + 1):
        t = i / (n + 1)
        x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1
        y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1
        out.append(coin(x, y, s))
    return "".join(out)


def spring(x, y, s=1.0):
    coils = "".join(f'<rect x="-12" y="{-8 - i * 7}" width="24" height="4" rx="2" fill="#8FA7A0"></rect>' for i in range(3))
    return (f'<g transform="translate({f(x)} {f(y)}) scale({f(s)})"><ellipse cy="1" rx="16" ry="4" fill="#000" opacity=".2"></ellipse>'
            f'<rect x="-15" y="-6" width="30" height="6" rx="3" fill="#2C2F47"></rect>{coils}'
            f'<rect x="-17" y="-34" width="34" height="8" rx="4" fill="{CORAL}"></rect></g>')


def bomb(x, y, s=1.0):
    return (f'<g transform="translate({f(x)} {f(y)}) scale({f(s)})"><ellipse cy="1" rx="13" ry="3.5" fill="#000" opacity=".22"></ellipse>'
            f'<circle cy="-13" r="13" fill="#232637"></circle><circle cx="-4" cy="-17" r="4" fill="#FFFFFF" opacity=".25"></circle>'
            f'<rect x="-4" y="-30" width="8" height="6" rx="2" fill="#555A73"></rect>'
            f'<path d="M0 -30 q4 -8 10 -6" fill="none" stroke="#C9B48A" stroke-width="2"></path>'
            f'<circle cx="11" cy="-37" r="3.5" fill="{GOLD}"></circle><circle cx="11" cy="-37" r="1.6" fill="#FFFFFF"></circle></g>')


def leaves(seed, x, y, n, length, angle0, angle1, color):
    r = Rand(seed)
    out = [f'<g fill="{color}">']
    for i in range(n):
        a = angle0 + (angle1 - angle0) * i / max(n - 1, 1) + r.between(-6, 6)
        ln = length * r.between(0.7, 1.15)
        wd = ln * 0.24
        out.append(f'<path transform="translate({f(x + r.between(-12, 12))} {f(y + r.between(-12, 12))}) rotate({f(a)})" d="M0 0 Q{f(ln * 0.45)} {f(-wd)} {f(ln)} 0 Q{f(ln * 0.45)} {f(wd)} 0 0 Z"></path>')
    out.append("</g>")
    return "".join(out)


def fireflies(seed, n, x0, y0, x1, y1, color=GOLD):
    r = Rand(seed)
    out = [f'<g fill="{color}">']
    for _ in range(n):
        out.append(f'<circle cx="{f(r.between(x0, x1))}" cy="{f(r.between(y0, y1))}" r="{f(r.between(1.2, 3))}" opacity="{f(r.between(0.35, 0.9))}"></circle>')
    out.append("</g>")
    return "".join(out)


# Hero portraits for the three skins (colours match the game's skin colours)
PORTRAITS = {
    "robot": '<line x1="60" y1="6" x2="60" y2="24" stroke="#5EE0C8" stroke-width="4"></line><circle cx="60" cy="6" r="6" fill="#FFD36B"></circle><rect x="28" y="24" width="64" height="48" rx="12" fill="#D9DBF0"></rect><rect x="38" y="38" width="44" height="18" rx="9" fill="#143834"></rect><circle cx="50" cy="47" r="4" fill="#8FE3CF"></circle><circle cx="70" cy="47" r="4" fill="#8FE3CF"></circle><rect x="32" y="78" width="56" height="56" rx="14" fill="#8C8FC4"></rect><path d="M74 78 h0 a14 14 0 0 1 14 14 v28 a14 14 0 0 1 -14 14 z" fill="#6E71A6"></path><rect x="40" y="134" width="14" height="12" rx="4" fill="#3B3F5C"></rect><rect x="66" y="134" width="14" height="12" rx="4" fill="#2C2F47"></rect>',
    "knight": '<path d="M60 4 C 80 4 86 20 74 24" fill="none" stroke="#FF7A59" stroke-width="8" stroke-linecap="round"></path><path d="M30 70 V 44 a30 30 0 0 1 60 0 V 70 Z" fill="#D9DBF0"></path><path d="M70 16 a30 30 0 0 1 20 28 V70 H70 Z" fill="#B9BBD6"></path><rect x="40" y="46" width="40" height="8" rx="4" fill="#143834"></rect><rect x="56" y="54" width="8" height="14" rx="3" fill="#143834"></rect><path d="M30 78 H 90 L 84 134 H 36 Z" fill="#8C8FC4"></path><path d="M50 90 h20 v14 a10 10 0 0 1 -20 0 Z" fill="#FFD36B"></path><rect x="40" y="134" width="14" height="12" rx="4" fill="#3B3F5C"></rect><rect x="66" y="134" width="14" height="12" rx="4" fill="#2C2F47"></rect>',
    "wizard": '<path d="M60 2 L 90 56 H 30 Z" fill="#7B6CF6"></path><path d="M60 2 L 90 56 H 70 Z" fill="#5E4FD9"></path><circle cx="66" cy="30" r="3" fill="#FFD36B"></circle><rect x="20" y="52" width="80" height="10" rx="5" fill="#5A4BD6"></rect><circle cx="60" cy="78" r="16" fill="#E9E4D6"></circle><path d="M46 84 Q 60 112 74 84 Z" fill="#F6F2E6"></path><path d="M34 98 H 86 L 94 140 H 26 Z" fill="#7B6CF6"></path><path d="M70 98 H86 L94 140 H74 Z" fill="#5E4FD9"></path>',
}


def portrait(skin, width, height):
    return f'<svg width="{width}" height="{height}" viewBox="0 0 120 150" aria-hidden="true">{PORTRAITS[skin]}</svg>'
