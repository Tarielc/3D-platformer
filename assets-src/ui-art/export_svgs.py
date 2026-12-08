"""Writes the painted UI backgrounds to public/art/*.svg.

Run from the repo root:  python assets-src/ui-art/export_svgs.py
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from scene import *  # noqa: E402,F403

OUT = pathlib.Path(__file__).resolve().parents[2] / "public" / "art"


def write(name, w, h, inner, par="xMidYMid slice"):
    OUT.mkdir(parents=True, exist_ok=True)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" '
           f'preserveAspectRatio="{par}">{inner}</svg>\n')
    (OUT / f"{name}.svg").write_text(svg, encoding="utf-8")


def left_forest(H, x1=560, seed=7):
    return (trees(seed, 7, -40, x1, H, H * 0.8, H * 1.1, "#0F2E2A", 1, 22, 40)
            + canopy(seed + 1, -60, x1 + 380, -10, "#0C2623", 70, 150, 10))


def title():
    W, H, p = 1440, 900, "m"
    sc = defs(p, [(0, "#17403B"), (0.35, "#3C7B70"), (0.62, "#A3D4C2"), (0.78, "#DCF0E4"), (1, "#7DB5A3")], glow=True)
    sc += sky(p, W, H, (1010, 560, 560))
    sc += rays(p, [(860, 70), (960, 40), (1080, 90), (1210, 50)], H, 0.25)
    sc += trees(3, 22, 560, 1440, 760, 460, 700, "#A6D2C5", 0.55, 5, 10)
    sc += island(11, 1010, 430, 130, 70, "#8DBFAF", "#7FB0A2", "#6FA192", 2, False)
    sc += island(12, 1340, 360, 90, 50, "#8DBFAF", "#7FB0A2", "#6FA192", 2, False)
    sc += mist(p, 1050, 640, 520, 80, 0.55)
    sc += trees(5, 9, 560, 1440, 900, 560, 820, "#5D978A", 0.85, 10, 18)
    sc += island(21, 1240, 520, 240, 120, "#4F8F67", "#2F625A", "#244F48", 4)
    sc += flag(1272, 514, 1.2)
    sc += mist(p, 900, 800, 700, 70, 0.45)
    sc += left_forest(H)
    sc += island(31, 900, 690, 560, 230, "#2E6A50", "#183F39", "#0F2D29", 6)
    sc += coins_on_arc(930, 600, 1215, 470, 170, 5)
    sc += hero(870, 686, 1.7)
    sc += leaves(41, 1440, 905, 9, 230, 190, 255, "#0A221F")
    sc += leaves(42, -10, 905, 8, 240, -80, -15, "#0A221F")
    sc += fireflies(51, 40, 560, 160, 1440, 820)
    write("title", W, H, sc)


def select():
    """Misty clearing with a light shaft; the 3D preview stands in the lit spot."""
    W, H, p = 1440, 810, "s"
    sc = defs(p, [(0, "#123733"), (0.5, "#2F6A61"), (0.8, "#7FB5A5"), (1, "#4E8A7C")], glow=True)
    sc += sky(p, W, H, (470, 470, 460))
    sc += rays(p, [(380, 150)], H, 0.04)
    sc += trees(61, 24, 0, 1440, 700, 420, 640, "#8DBFAF", 0.4, 5, 9)
    sc += mist(p, 520, 620, 620, 90, 0.5)
    sc += trees(62, 10, 0, 1440, 810, 560, 780, "#4E8A7C", 0.8, 9, 16)
    sc += mist(p, 470, 790, 700, 60, 0.35)
    sc += trees(64, 6, 840, 1480, 810, 700, 900, "#0F2E2A", 1, 22, 36)
    sc += canopy(65, 760, 1500, -20, "#0C2623", 80, 150, 8)
    sc += leaves(66, -10, 815, 8, 220, -80, -15, "#0A221F")
    sc += fireflies(67, 34, 120, 160, 820, 760)
    write("select", W, H, sc)


def complete():
    W, H, p = 1440, 810, "c"
    sc = defs(p, [(0, "#1E4640"), (0.4, "#6E9F8C"), (0.66, "#EBD3A2"), (0.8, "#FBE8C4"), (1, "#BFD3B0")], glow=True, glow_color="#FFF4DA")
    sc += sky(p, W, H, (1010, 470, 540))
    sc += rays(p, [(880, 80), (1010, 50), (1140, 90)], H, 0.18)
    sc += trees(82, 22, 560, 1440, 700, 420, 640, "#C9D8B8", 0.45, 5, 9)
    sc += island(83, 700, 380, 120, 60, "#B9CDB0", "#A9BFA0", "#98B090", 2, False)
    sc += island(84, 1340, 330, 110, 55, "#B9CDB0", "#A9BFA0", "#98B090", 2, False)
    sc += mist(p, 1000, 620, 600, 80, 0.55, "#FFF1DC")
    sc += trees(85, 8, 560, 1440, 810, 560, 760, "#6E9F8C", 0.75, 10, 16)
    sc += left_forest(H, 520, seed=86)
    sc += island(87, 1010, 590, 520, 210, "#4F8F67", "#2F5F55", "#234A44", 6)
    sc += flag(1090, 586, 2.3)
    sc += hero(950, 586, 1.8, jump=30)
    for dx, dy, s in [(-80, -190, 0.9), (-10, -230, 1.1), (70, -200, 0.8), (-130, -130, 0.7), (110, -140, 0.95)]:
        sc += coin(950 + dx, 586 + dy, s)
    sc += leaves(88, 1450, 815, 9, 220, 190, 255, "#0A221F")
    sc += fireflies(89, 40, 560, 120, 1440, 760, "#FFE7A6")
    write("complete", W, H, sc)


def hero_card():
    write("hero-card", 360, 230,
          defs("c", [(0, "#2F6A61"), (0.7, "#A3D4C2"), (1, "#7DB5A3")])
          + sky("c", 360, 230)
          + trees(91, 8, 0, 360, 230, 140, 220, "#7FB3A5", 0.5, 4, 7)
          + island(92, 180, 200, 230, 70, "#3F7D5C", "#1F4A44", "#163A35", 3, True),
          par="xMidYMax slice")


def levels():
    write("level-1", 400, 220,
          defs("a", [(0, "#2F6A61"), (0.65, "#C8E7D8"), (1, "#8DBFAF")], glow=True)
          + sky("a", 400, 220, (260, 140, 200))
          + trees(101, 10, 0, 400, 220, 120, 200, "#A6D2C5", 0.5, 3, 6)
          + island(102, 300, 110, 90, 45, "#4F8F67", "#2F625A", "#244F48", 2) + flag(312, 106, 0.6)
          + island(103, 110, 160, 170, 70, "#2E6A50", "#183F39", "#0F2D29", 3)
          + coins_on_arc(130, 130, 290, 90, 50, 3, 0.7) + hero(110, 158, 0.75))
    pipes = "".join(
        f'<rect x="{x}" y="{y}" width="34" height="{220 - y}" fill="#3FA27A"></rect><rect x="{x + 22}" y="{y}" width="12" height="{220 - y}" fill="#2D7D5C"></rect><rect x="{x - 6}" y="{y - 14}" width="46" height="18" rx="4" fill="#57BE92"></rect>'
        for x, y in [(70, 130), (190, 100), (300, 150)])
    ripples = "".join(f'<path d="M{x} {y} q10 -5 20 0 t20 0" fill="none" stroke="#CFF1F7" stroke-width="2" opacity=".7"></path>'
                      for x, y in [(30, 184), (140, 196), (250, 182), (330, 204), (90, 208)])
    write("level-2", 400, 220,
          '<defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B5D7C"></stop><stop offset=".7" stop-color="#A9DCE6"></stop></linearGradient></defs>'
          '<rect width="400" height="220" fill="url(#b)"></rect>'
          '<path d="M0 120 Q60 96 120 118 T240 112 T400 116 V220 H0Z" fill="#6FAFC2" opacity=".6"></path>'
          + pipes + '<rect y="168" width="400" height="52" fill="#2F7FA0" opacity=".92"></rect>' + ripples
          + hero(207, 86, 0.7))
    blocks = ["#EF5B48", "#FF9F4A", "#FFD36B", "#6CC788", "#4FA3D9", "#7B6CF6"]
    tower = "".join(
        f'<rect x="{200 - (66 - i * 8)}" y="{220 - (i + 1) * 30}" width="{(66 - i * 8) * 2}" height="30" rx="5" fill="{c}"></rect>'
        f'<rect x="{200 + (66 - i * 8) - 16}" y="{220 - (i + 1) * 30}" width="16" height="30" fill="#000" opacity=".14"></rect>'
        for i, c in enumerate(blocks))
    write("level-3", 400, 220,
          '<defs><linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B2E5A"></stop><stop offset=".75" stop-color="#F2A7A0"></stop><stop offset="1" stop-color="#FBD3B7"></stop></linearGradient></defs>'
          '<rect width="400" height="220" fill="url(#r)"></rect>'
          '<g fill="#FFFFFF" opacity=".55"><ellipse cx="70" cy="150" rx="70" ry="18"></ellipse><ellipse cx="330" cy="120" rx="80" ry="16"></ellipse></g>'
          + tower + flag(200, 40, 0.55))


if __name__ == "__main__":
    title()
    select()
    complete()
    hero_card()
    levels()
    print("wrote", sorted(p.name for p in OUT.glob("*.svg")))
