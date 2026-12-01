import glob
import os
import cv2
import numpy as np
from PIL import Image

ARTIFACT_DIR = r"C:\Users\kshit\.gemini\antigravity\brain\67f57560-7a6e-4e67-97ec-1b99edec0c53"
OUT_DIR = r"c:\Users\kshit\Desktop\code\next\monarch\public\spices\ingredients"
os.makedirs(OUT_DIR, exist_ok=True)


def remove_white_bg_floodfill(img_path: str, out_path: str, target_size: int = 560) -> None:
    """Remove white background and neutral cast shadows connected to image edges."""
    bgr = cv2.imread(img_path, cv2.IMREAD_COLOR)
    if bgr is None:
        raise FileNotFoundError(img_path)

    h, w = bgr.shape[:2]
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32)

    max_c = rgb.max(axis=2)
    min_c = rgb.min(axis=2)
    chroma = max_c - min_c

    # Background candidates: pure white + neutral gray cast shadows (very low chroma)
    is_bg_candidate = ((min_c > 215) & (chroma < 20)) | ((min_c > 158) & (chroma < 13))

    ff_input = is_bg_candidate.astype(np.uint8) * 255
    _, labels = cv2.connectedComponents(ff_input, connectivity=4)

    border_labels = set()
    border_labels.update(labels[0, :].tolist())
    border_labels.update(labels[h - 1, :].tolist())
    border_labels.update(labels[:, 0].tolist())
    border_labels.update(labels[:, w - 1].tolist())
    border_labels.discard(0)

    bg_mask = np.isin(labels, list(border_labels))

    # Remove tiny isolated pure-white interior gaps between particles/pods
    bright_holes = (min_c > 240) & (chroma < 12)
    bg_mask = bg_mask | bright_holes

    alpha = np.where(bg_mask, 0.0, 255.0).astype(np.float32)

    # Smooth 2px transition band around subject edges
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    dilated_bg = cv2.dilate(bg_mask.astype(np.uint8), kernel, iterations=1) > 0
    edge_band = dilated_bg & (~bg_mask)

    whiteness = np.clip((min_c - 155.0) / 100.0, 0.0, 1.0)
    low_chroma = np.clip(1.0 - chroma / 26.0, 0.0, 1.0)
    edge_bg_prob = whiteness * low_chroma
    alpha[edge_band] = 255.0 * (1.0 - edge_bg_prob[edge_band])

    alpha_u8 = np.clip(alpha, 0, 255).astype(np.uint8)
    alpha_blur = cv2.GaussianBlur(alpha_u8, (3, 3), 0.6)
    interior = ~dilated_bg
    alpha_final = np.where(interior, 255, alpha_blur)
    alpha_final[bg_mask] = 0

    # De-fringe semi-transparent edge pixels against white background
    a_norm = np.maximum(alpha_final.astype(np.float32) / 255.0, 1e-3)
    semi = (alpha_final > 0) & (alpha_final < 250)
    for c in range(3):
        ch = rgb[:, :, c]
        recovered = (ch - 255.0 * (1.0 - a_norm)) / a_norm
        ch[semi] = np.clip(recovered[semi], 0.0, 255.0)
        rgb[:, :, c] = ch

    rgba = np.dstack([rgb.astype(np.uint8), alpha_final])
    pil_img = Image.fromarray(rgba, mode="RGBA")

    # Trim transparent bounding box
    bbox = pil_img.getbbox()
    if bbox:
        pil_img = pil_img.crop(bbox)

    # Fit inside square target_size x target_size with slight margin
    inner = target_size - 16
    pil_img.thumbnail((inner, inner), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (target_size, target_size), (0, 0, 0, 0))
    ox = (target_size - pil_img.width) // 2
    oy = (target_size - pil_img.height) // 2
    canvas.paste(pil_img, (ox, oy), pil_img)
    canvas.save(out_path, "WEBP", quality=90, method=6)
    print(f"Saved {out_path} ({canvas.size})")


def main():
    keys = [
        "m01_left", "m01_right",
        "m02_left", "m02_right",
        "m05_left", "m05_right",
        "w06_left", "w06_right",
        "m06_left", "m06_right",
    ]
    for k in keys:
        matches = sorted(glob.glob(os.path.join(ARTIFACT_DIR, f"{k}*.jpg")))
        if not matches:
            print(f"MISSING: {k}")
            continue
        remove_white_bg_floodfill(matches[-1], os.path.join(OUT_DIR, f"{k}.webp"))


if __name__ == "__main__":
    main()
