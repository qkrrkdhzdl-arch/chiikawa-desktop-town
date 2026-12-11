from PIL import Image, ImageDraw

MAP = [
    '..............',
    '...oo....oo...',
    '..oWWo..oWWo..',
    '..oWWooooWWo..',
    '.oWWWWWWWWWWo.',
    '.oWWWWWWWWWWo.',
    '.oWkkWWWWkkWo.',
    '.oWkkWWWWkkWo.',
    '.oWppWWWWppWo.',
    '.oWWWWmmWWWWo.',
    '..oWWWWWWWWo..',
    '...oooooooo...',
    '..oWWWWWWWWo..',
    '..oWWWWWWWWo..',
    '..ooWWooWWoo..',
    '..............',
]
PAL = {'.': None, 'o': (58, 47, 66), 'W': (253, 251, 246), 'k': (42, 34, 49),
       'p': (245, 167, 189), 'm': (164, 99, 122)}


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def sky(img, h, c1, c2):
    d = ImageDraw.Draw(img)
    for y in range(h):
        d.line([(0, y), (img.width, y)], fill=lerp(c1, c2, y / max(1, h - 1)))


def draw_char(img, px, ox, oy, pal=PAL):
    d = ImageDraw.Draw(img)
    for y, row in enumerate(MAP):
        for x, ch in enumerate(row):
            col = pal.get(ch)
            if col:
                d.rectangle([ox + x * px, oy + y * px, ox + (x + 1) * px - 1, oy + (y + 1) * px - 1], fill=col)


# ---- app icon 1024 ----
S = 1024
icon = Image.new('RGBA', (S, S), (0, 0, 0, 0))
sky(icon, S, (120, 176, 214), (214, 236, 246))
d = ImageDraw.Draw(icon)
# sun glow
d.ellipse([S * 0.62, -S * 0.18, S * 1.18, S * 0.38], fill=(255, 240, 200, 110))
# ground
d.rectangle([0, int(S * 0.74), S, S], fill=(150, 116, 92))
d.rectangle([0, int(S * 0.74), S, int(S * 0.78)], fill=(206, 210, 202))
for i in range(30):
    x = (i * 137) % S
    y = int(S * 0.80) + ((i * 61) % int(S * 0.17))
    d.rectangle([x, y, x + 26, y + 12], fill=(110, 82, 64))
# house block (simple pixel house behind)
hx, hy, hw, hh = int(S * 0.06), int(S * 0.42), int(S * 0.34), int(S * 0.34)
d.rectangle([hx, hy, hx + hw, hy + hh], fill=(242, 227, 200))
d.polygon([(hx - 26, hy), (hx + hw // 2, hy - 130), (hx + hw + 26, hy)], fill=(163, 83, 74))
d.rectangle([hx + hw - 60, hy + 60, hx + hw - 14, hy + 130], fill=(255, 214, 122))
# character
px = 34
cw = 14 * px
ch = 16 * px
draw_char(icon, px, (S - cw) // 2 + 30, S - ch - int(S * 0.14))
# star
for (sx, sy, s) in [(S * 0.78, S * 0.30, 26), (S * 0.86, S * 0.44, 16)]:
    d.rectangle([sx - s, sy - s // 2, sx + s, sy + s // 2], fill=(246, 213, 101, 230))
icon.save('build/icon.png')

# ---- tray template 44x44 (2x of 22) ----
T = 44
tray = Image.new('RGBA', (T, T), (0, 0, 0, 0))
black = {'.': None, 'o': (0, 0, 0, 255), 'W': (0, 0, 0, 255), 'k': (0, 0, 0, 255),
         'p': (0, 0, 0, 90), 'm': (0, 0, 0, 255)}
draw_char(tray, 2, 4, 2, black)
tray.save('build/tray.png')
print('ok')
