"""Draws og.png (1200x630), the preview card Discord/Twitter show for the site."""
import random
from PIL import Image, ImageDraw

W, H, S = 300, 158, 4  # drawn small, scaled 4x with nearest-neighbour so pixels stay crisp
img = Image.new("RGB", (W, H))
d = ImageDraw.Draw(img)
rnd = random.Random(7)

top, bot = (7, 16, 31), (47, 79, 115)
for y in range(H):
    t = y / H
    d.line([(0, y), (W, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip(top, bot)))
for _ in range(90):
    v = rnd.randint(90, 255)
    d.point((rnd.randrange(W), rnd.randrange(110)), fill=(v, v, v))
d.rectangle([250, 14, 261, 25], fill=(244, 241, 201))
d.rectangle([253, 17, 256, 20], fill=(220, 216, 168))

ground = H - 16
x = 0
while x < W:  # town
    w, h = rnd.randint(6, 13), rnd.randint(8, 22)
    if 205 < x + w and x < 268:
        x = 270
        continue
    d.rectangle([x, ground - h, x + w - 1, ground - 1], fill=(14, 26, 20))
    for wy in range(ground - h + 3, ground - 3, 4):
        for wx in range(x + 2, x + w - 1, 3):
            if rnd.random() < 0.25:
                d.rectangle([wx, wy, wx, wy + 1], fill=(246, 210, 74))
    x += w + 1 + rnd.randint(0, 2)
cx, cw, ch, dark = 224, 50, 36, (11, 21, 16)  # castle
d.rectangle([cx, ground - ch, cx + cw, ground], fill=dark)
for tx in (cx - 4, cx + cw - 8):
    d.rectangle([tx, ground - ch - 16, tx + 12, ground], fill=dark)
    for bx in range(tx, tx + 12, 4):
        d.rectangle([bx, ground - ch - 19, bx + 1, ground - ch - 17], fill=dark)
    d.rectangle([tx + 5, ground - ch - 9, tx + 6, ground - ch - 7], fill=(246, 210, 74))
kx = cx + cw // 2 - 7
d.rectangle([kx, ground - ch - 24, kx + 14, ground], fill=dark)
d.line([(kx + 6, ground - ch - 40), (kx + 6, ground - ch - 25)], fill=(184, 184, 184))
d.rectangle([kx + 7, ground - ch - 40, kx + 15, ground - ch - 35], fill=(63, 143, 43))
d.rectangle([kx + 10, ground - ch - 39, kx + 12, ground - ch - 36], fill=(246, 210, 74))
d.rectangle([cx + cw // 2 - 4, ground - 10, cx + cw // 2 + 4, ground], fill=(42, 26, 12))
grass, dirt = [(90, 168, 50), (76, 139, 43), (108, 191, 60)], [(122, 78, 36), (107, 68, 32), (138, 90, 43), (94, 59, 27)]
for gx in range(0, W, 2):
    d.rectangle([gx, ground, gx + 1, ground + 1], fill=rnd.choice(grass))
    for gy in range(ground + 2, H, 2):
        d.rectangle([gx, gy, gx + 1, gy + 1], fill=rnd.choice(dirt))

FONT = {  # 5x7 pixel glyphs
    "A": ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    "B": ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
    "C": ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
    "E": ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
    "G": ["01111", "10000", "10000", "10011", "10001", "10001", "01111"],
    "I": ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
    "L": ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
    "M": ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
    "N": ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
    "O": ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    "P": ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
    "S": ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
    "T": ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    "V": ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
    "W": ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
    "X": ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
    "Z": ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
    ".": ["00000", "00000", "00000", "00000", "00000", "00000", "00100"],
    " ": ["00000"] * 7,
}

def text(s, x, y, scale, color, shadows=()):
    width = len(s) * 6 * scale - scale
    x = x if x >= 0 else (W - width) // 2
    for dx, dy, c in list(shadows) + [(0, 0, color)]:
        for i, ch in enumerate(s):
            for r, row in enumerate(FONT[ch]):
                for col, bit in enumerate(row):
                    if bit == "1":
                        px, py = x + dx + (i * 6 + col) * scale, y + dy + r * scale
                        d.rectangle([px, py, px + scale - 1, py + scale - 1], fill=c)

text("AXIOM", -1, 18, 4, (246, 210, 74), [(2, 2, (61, 42, 6)), (1, 1, (168, 121, 26))])
text("A NEW CIVILIZATION ON BAGEL SMP", -1, 54, 1, (230, 230, 230), [(1, 1, (0, 0, 0))])
text("BAGELSMP.COM", -1, 66, 1, (85, 255, 85), [(1, 1, (0, 0, 0))])

img.resize((W * S, H * S), Image.NEAREST).crop((0, 1, 1200, 631)).save("og.png", optimize=True)
print("og.png written")
