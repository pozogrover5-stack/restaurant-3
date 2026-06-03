import os
from PIL import Image, ImageOps
import pillow_heif
pillow_heif.register_heif_opener()
Image.MAX_IMAGE_PIXELS = None  # allow the big PNG

SRC = r"C:\Users\GROBER\Desktop\restaurant-3\imagenes y videos del restaurante"
PLATOS = os.path.join(SRC, "FOTOS_PLATOS_Y_LOCAL")
OUT = r"C:\Users\GROBER\Desktop\restaurant-3\assets\img"
os.makedirs(OUT, exist_ok=True)

# Rebuild the same indexed file list used to identify the previews
allfiles = []
for folder in (PLATOS, SRC):
    for f in sorted(os.listdir(folder)):
        p = os.path.join(folder, f)
        if os.path.isfile(p) and f.lower().endswith((".jpg", ".jpeg", ".heic", ".png")):
            allfiles.append(p)

# name -> (source_index, width, height)  (cover-crop centered)
JOBS = {
    # Portada / estructura
    "hero":          (42, 1600, 900),
    "hero-sm":       (42, 960, 540),
    "nosotros":      (0,  900, 1125),
    # Equipo
    "team-gisel":    (12, 700, 840),
    "team-roberto":  (50, 700, 840),
    "team-jonathan": (45, 700, 840),
    # Ambiente
    "amb-fachada":   (16, 900, 675),
    "amb-parrilla":  (35, 900, 675),
    "amb-interior":  (8,  900, 675),
    "amb-equipo":    (47, 900, 675),
    # Carta (cuadradas)
    "plato-lomo":        (21, 600, 600),
    "plato-parrilla":    (35, 600, 600),
    "plato-bife":        (38, 600, 600),
    "plato-anticucho":   (27, 600, 600),
    "plato-mollejas":    (28, 600, 600),
    "plato-pollo-entero":(31, 600, 600),
    "plato-medio-pollo": (34, 600, 600),
    "plato-cuarto":      (32, 600, 600),
    "plato-combo":       (33, 600, 600),
    "plato-ceviche":     (23, 600, 600),
    "plato-jalea":       (11, 600, 600),
}

total = 0
rows = []
for name, (idx, w, h) in JOBS.items():
    src = allfiles[idx]
    im = Image.open(src)
    im = ImageOps.exif_transpose(im).convert("RGB")
    im = ImageOps.fit(im, (w, h), Image.LANCZOS)  # cover crop, centered
    out = os.path.join(OUT, name + ".webp")
    im.save(out, "WEBP", quality=80, method=6)
    kb = os.path.getsize(out) / 1024
    total += kb
    rows.append(f"{name+'.webp':22s} {w}x{h:<5d} {kb:7.1f} KB   <= {os.path.basename(src)}")

print("\n".join(rows))
print(f"\n{len(JOBS)} imagenes · total {total/1024:.2f} MB")
