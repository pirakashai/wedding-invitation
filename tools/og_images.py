"""Make the purple (reception) and two-colour (both) WhatsApp preview pictures from images/og.jpg."""
from PIL import Image, ImageOps, ImageDraw, ImageFont
base = Image.open("images/og.jpg").convert("RGB")
W, H = base.size
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf", 40)

def purple(im):
    g = ImageOps.grayscale(im)
    return ImageOps.colorize(g, black="#2a1040", mid="#8a5bb8", white="#f6effc")

def ribbon(im, text, color, box):
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = box
    d.rounded_rectangle(box, radius=26, fill=color)
    tw = d.textlength(text, font=F)
    d.text(((x0 + x1 - tw) / 2, y0 + 8), text, font=F, fill="white")

r = purple(base); ribbon(r, "Wedding Reception", "#5b2a86", (W/2-240, H-90, W/2+240, H-28))
r.save("images/og-reception.jpg", quality=88)

b = base.copy(); b.paste(purple(base).crop((W//2, 0, W, H)), (W//2, 0))
ImageDraw.Draw(b).line([(W//2, 0), (W//2, H)], fill="white", width=6)
ribbon(b, "Wedding", "#7a1d2c", (W/2-330, H-90, W/2-30, H-28))
ribbon(b, "Reception", "#5b2a86", (W/2+30, H-90, W/2+350, H-28))
b.save("images/og-both.jpg", quality=88)

w = base.copy(); ribbon(w, "Wedding", "#7a1d2c", (W/2-150, H-90, W/2+150, H-28))
w.save("images/og-wedding.jpg", quality=88)
