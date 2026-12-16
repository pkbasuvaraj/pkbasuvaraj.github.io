"""
protect_photos.py  -  make password-locked, watermarked copies of trip photos

How to use (no arguments needed, just run it):
    1. Put your original photos in   photos_private/<trip-name>/
       e.g. photos_private/agu-2026/poster.jpg
       (photos_private is never uploaded: it is listed in .gitignore)
    2. Write your password in        tools/photo_password.txt
       (also never uploaded)
    3. Run:   python tools/protect_photos.py
    4. Copy the lines it prints into the "photos:" part of your trip file
       in _trips/, then commit and push the new files in photos/locked/.

Needs:  pip install pillow cryptography

The website asks visitors for the same password before it shows the photos.
To change the password: put the new one in photo_password.txt, delete
assets/data/photo_lock.json and the photos/locked folder, and run again.
"""
import base64
import io
import json
import os
import secrets
import sys

from PIL import Image, ImageDraw, ImageFont, ImageOps
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

# ───────────────────────── settings ─────────────────────────
REPO_FOLDER     = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INPUT_FOLDER    = os.path.join(REPO_FOLDER, "photos_private")    # originals, one sub-folder per trip
OUTPUT_FOLDER   = os.path.join(REPO_FOLDER, "photos", "locked")  # encrypted copies (these get uploaded)
PASSWORD_FILE   = os.path.join(REPO_FOLDER, "tools", "photo_password.txt")
LOCK_FILE       = os.path.join(REPO_FOLDER, "assets", "data", "photo_lock.json")
MAX_SIZE        = 1600                       # longest side in pixels of the web copy
JPEG_QUALITY    = 82
WATERMARK_TEXT  = "© Praveen Basuvaraj"
ITERATIONS      = 250000                     # password hashing strength
CHECK_TEXT      = b"pkb-photo-lock-ok"       # used by the site to test the password
PHOTO_TYPES     = (".jpg", ".jpeg", ".png", ".webp")
# ─────────────────────────────────────────────────────────────


def derive_key(password, salt):
    kdf = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=ITERATIONS)
    return kdf.derive(password.encode("utf-8"))


def encrypt(key, data):
    iv = secrets.token_bytes(12)
    return iv + AESGCM(key).encrypt(iv, data, None)


def decrypt(key, blob):
    return AESGCM(key).decrypt(blob[:12], blob[12:], None)


def load_font(size):
    for name in ("DejaVuSans-Bold.ttf", "Arial Bold.ttf", "arialbd.ttf", "Arial.ttf", "Helvetica.ttc"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def web_copy(path):
    """Resize, add the watermark and return JPEG bytes (EXIF/GPS data is dropped)."""
    im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    im.thumbnail((MAX_SIZE, MAX_SIZE))
    w, h = im.size
    layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    font = load_font(max(16, w // 40))
    box = draw.textbbox((0, 0), WATERMARK_TEXT, font=font)
    tw, th = box[2] - box[0], box[3] - box[1]
    margin = max(12, w // 60)
    x, y = w - tw - margin, h - th - margin
    draw.text((x + 2, y + 2), WATERMARK_TEXT, font=font, fill=(0, 0, 0, 110))
    draw.text((x, y), WATERMARK_TEXT, font=font, fill=(255, 255, 255, 150))
    # faint diagonal watermark across the middle as well
    big = load_font(max(24, w // 14))
    tile = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(tile).text((w // 2, h // 2), WATERMARK_TEXT, font=big, fill=(255, 255, 255, 28), anchor="mm")
    tile = tile.rotate(25, resample=Image.BICUBIC)
    im = Image.alpha_composite(Image.alpha_composite(im.convert("RGBA"), tile), layer).convert("RGB")
    out = io.BytesIO()
    im.save(out, "JPEG", quality=JPEG_QUALITY, progressive=True)
    return out.getvalue()


def main():
    if not os.path.isfile(PASSWORD_FILE):
        sys.exit("Write your photo password in " + PASSWORD_FILE + " first.")
    password = open(PASSWORD_FILE, encoding="utf-8").read().strip()
    if len(password) < 8:
        sys.exit("Please use a password of at least 8 characters.")
    if not os.path.isdir(INPUT_FOLDER):
        os.makedirs(INPUT_FOLDER)
        sys.exit("Put your photos in " + INPUT_FOLDER + "/<trip-name>/ and run again.")

    # One salt for the whole site, saved together with a check value for the password
    if os.path.isfile(LOCK_FILE):
        lock = json.load(open(LOCK_FILE))
        salt = base64.b64decode(lock["salt"])
        key = derive_key(password, salt)
        try:
            decrypt(key, base64.b64decode(lock["check"]))
        except Exception:
            sys.exit("This password does not match the one already used on the site.\n"
                     "To change it, delete " + LOCK_FILE + " and photos/locked/, then run again.")
    else:
        salt = secrets.token_bytes(16)
        key = derive_key(password, salt)
        os.makedirs(os.path.dirname(LOCK_FILE), exist_ok=True)
        lock = {"salt": base64.b64encode(salt).decode(), "iterations": ITERATIONS,
                "check": base64.b64encode(encrypt(key, CHECK_TEXT)).decode()}
        json.dump(lock, open(LOCK_FILE, "w"), indent=2)
        print("Created", LOCK_FILE)

    for trip in sorted(os.listdir(INPUT_FOLDER)):
        src_dir = os.path.join(INPUT_FOLDER, trip)
        if not os.path.isdir(src_dir):
            continue
        out_dir = os.path.join(OUTPUT_FOLDER, trip)
        os.makedirs(out_dir, exist_ok=True)
        lines = []
        for name in sorted(os.listdir(src_dir)):
            if not name.lower().endswith(PHOTO_TYPES):
                continue
            src = os.path.join(src_dir, name)
            out_name = os.path.splitext(name)[0] + ".jpg.enc"
            dst = os.path.join(out_dir, out_name)
            if not os.path.isfile(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
                open(dst, "wb").write(encrypt(key, web_copy(src)))
                print("  locked", os.path.relpath(dst, REPO_FOLDER))
            lines.append('  - file: /photos/locked/%s/%s\n    caption: "%s"' % (trip, out_name, os.path.splitext(name)[0]))
        if lines:
            print("\nphotos for _trips/%s.md:\nphotos:\n%s\n" % (trip, "\n".join(lines)))


main()
