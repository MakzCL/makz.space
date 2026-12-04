# SEND logo geometry: the hexagon S, and the SEND wordmark drawn in the same style.
# Every logo file in the brand kit and the apps is generated from these shapes (build.py), so they never drift apart.
W, H = 100.46, 116.0          # one letter: the S hexagon's width and height
HALF, SIDE_T, SIDE_B = 50.23, 29.0, 87.0
STEM = 28.23                   # vertical stroke width
SLOT = 12.0                    # slot height (and N's slot width)
SL = 6.93                      # slanted slot end: 60 degrees (SLOT / tan 60)
r = lambda v: f"{v:.2f}".rstrip('0').rstrip('.')
def path(pts, dx=0, dy=0): return "M" + " L".join(f"{r(x+dx)} {r(y+dy)}" for x, y in pts) + " Z"

# The S (the logo): a pointy-top hexagon with two slots, the upper one open to the right, the lower one to the left.
S = [(HALF,0),(W,SIDE_T),(W,37),(35.16,37),(28.23,49),(W,49),(W,SIDE_B),(HALF,H),(0,SIDE_B),(0,79),(65.30,79),(72.23,67),(0,67),(0,SIDE_T)]
# E: the hexagon's left half, both slots open to the right
E = [(0,SIDE_T),(HALF,0),(W,0),(W,37),(35.16,37),(28.23,49),(W,49),(W,67),(35.16,67),(28.23,79),(W,79),(W,H),(HALF,H),(0,SIDE_B)]
# N: a block with two vertical slots (open bottom, open top), their ends slanted along the N's diagonal
NA, NB = STEM, W - STEM - SLOT
N = [(0,0),(NB,0),(NB,H-37-SL),(NB+SLOT,H-37),(NB+SLOT,0),(W,0),(W,H),(NA+SLOT,H),(NA+SLOT,37+SL),(NA,37),(NA,H),(0,H)]
# D: the hexagon's right half, with a counter shaped like it
D_OUT = [(0,0),(HALF,0),(W,SIDE_T),(W,SIDE_B),(HALF,H),(0,H)]
k = (W-STEM-HALF) * SIDE_T / HALF
D_IN = [(STEM,37),(HALF,37),(W-STEM,37+k),(W-STEM,79-k),(HALF,79),(STEM,79)]

def mark_path(size=128):
    """The S as one path, centred in a size x size square."""
    return path(S, (size-W)/2, (size-H)/2)

def wordmark_paths(gap=14, split=False):
    step = W + gap
    s = path(S); e = path(E, step); n = path(N, 2*step); d = path(D_OUT, 3*step) + " " + path(D_IN[::-1], 3*step)
    return (s, e + " " + n + " " + d), 4*W + 3*gap

def wordmark_svg(fill, end_fill=None, gap=14, pad=0):
    (s, end), w = wordmark_paths(gap)
    vb = f"{-pad} {-pad} {r(w+2*pad)} {r(H+2*pad)}"
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="SEND"><path fill="{fill}" d="{s}"/><path fill="{end_fill or fill}" fill-rule="evenodd" d="{end}"/></svg>'
