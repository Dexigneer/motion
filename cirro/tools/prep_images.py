"""Photo prep for v7. Needs RGBA cut-outs in <dir> (from @imgly/background-removal-node). python3 tools/prep_images.py <dir>"""
import sys, os, glob, cv2, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = sys.argv[1]
def save(p, a, q=90): cv2.imwrite(f"{R}/assets/{p}.webp", a, [cv2.IMWRITE_WEBP_QUALITY, q])
def load(n): return cv2.imread(f"{D}/{n}.png", -1)
def crop(a, x0, y0, x1, y1): h, w = a.shape[:2]; return a[int(y0*h):int(y1*h), int(x0*w):int(x1*w)].copy()
def solid(a, lo=90, hi=190): a[..., 3] = np.clip((a[..., 3].astype(np.float32) - lo) * 255 / (hi - lo), 0, 255).astype(np.uint8); return a
def largest(a, n=1):
    m = (a[..., 3] > 128).astype(np.uint8); k, l, s, _ = cv2.connectedComponentsWithStats(m); o = np.argsort(-s[1:, 4])[:n] + 1
    keep = cv2.dilate(np.isin(l, o).astype(np.uint8), np.ones((5, 5))); a[..., 3] = a[..., 3] * keep; return a
# tram: close window holes, then mirror into a full car
t = load("img12"); src = cv2.imread(f"{R}/assets/images/img12.webp"); h, w = t.shape[:2]
body = np.zeros((h, w), np.uint8); cv2.fillPoly(body, [np.array([[764, 470], [985, 455], [1110, 470], [1536, 505], [1536, 792], [1100, 806], [985, 812], [760, 800]])], 255)
t = largest(solid(np.dstack([src, np.maximum(t[..., 3], body)]), 110, 200)); Y0, Y1, XF = 335, 822, 1088
front = t[Y0:Y1, 742:XF]; SW = 640  # square up the receding side, then mirror it into a whole car
H = cv2.getPerspectiveTransform(np.float32([[XF, 455], [1520, 501], [1520, 791], [XF, 806]]), np.float32([[0, 455 - Y0], [SW, 455 - Y0], [SW, 806 - Y0], [0, 806 - Y0]]))
side = cv2.warpPerspective(t, H, (SW, Y1 - Y0), flags=cv2.INTER_CUBIC); half = np.hstack([front, side]); save("cut/tram", np.hstack([half, half[:, ::-1]]))
b = solid(load("img09"), 60, 190); b = crop(b, .345, .01, .81, .567); save("cut/belem", largest(b))
d = load("thumb_d1"); d = crop(d, .36, .15, .87, .66); save("cut/dome", largest(solid(d, 50, 170)))
l = crop(solid(load("img11")), .69, .43, .985, .81); save("cut/lemon", largest(l))
p = solid(load("img02")); yy, xx = np.mgrid[:p.shape[0], :p.shape[1]]; C3 = [(278, 695, 220, 190), (740, 607, 219, 178), (549, 962, 238, 200)]
dist = np.stack([np.hypot((xx - c[0]) / c[2], (yy - c[1]) / c[3]) for c in C3]); own = (dist * np.array([1.06, 1, .93])[:, None, None]).argmin(0)
for i in range(3):
    q = p.copy(); q[..., 3] = np.where((own == i) & (dist[i] < 1.12), q[..., 3], 0); q = largest(q); ys, xs = np.where(q[..., 3] > 40); save(f"cut/pastel{i}", q[ys.min():ys.max()+1, xs.min():xs.max()+1])
g = load("img08"); g = crop(g, .455, .09, .592, .54); save("cut/penatower", largest(solid(g, 70, 170)))
# cold monochrome versions, mapped navy -> powder blue from the photos' own palette
A, B = np.array([48, 32, 21.]), np.array([211, 177, 151.])
for f in glob.glob(R + "/assets/images/*.webp"):
    im = cv2.imread(f); k = 720 / max(im.shape[:2]); 
    if "img03" in f: k = 1
    im = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); y = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255; y = np.clip((y - .1) / .72, 0, 1)[..., None]
    save("duo/" + os.path.basename(f)[:-5], (A * (1 - y) + B * y).astype(np.uint8), 86)
