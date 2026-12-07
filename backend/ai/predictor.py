"""
Stateless single-frame ASL letter predictor.

This replaces the old video_loop()/predict() pair from the desktop app.
Given one BGR image (a webcam frame or a decoded screenshot from the
Next.js frontend), it returns the predicted character — no camera, no
window, no loop. Django's view calls FramePredictor.predict() once per
incoming HTTP request.

The disambiguation rules below (the long chain of coordinate checks)
are ported as-is from the original model's predict() method — they are
what turns the CNN's raw top-2 guess into a specific letter, and they
were tuned against the original dataset, so the geometry itself is
untouched. Only the GUI/state plumbing around it has been removed.
"""
import logging
import math
import os

import cv2
import numpy as np

from .model_loader import get_model, get_hand_detectors

logger = logging.getLogger(__name__)

OFFSET = 29
CANVAS_SIZE = 400
WHITE_CANVAS_PATH = os.path.join(os.path.dirname(__file__), "white.jpg")


def _distance(a, b):
    return math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)


def _draw_skeleton(pts, white, ox, oy):
    finger_bones = [range(0, 4), range(5, 8), range(9, 12), range(13, 16), range(17, 20)]
    for bone in finger_bones:
        bone = list(bone)
        for t in bone:
            cv2.line(white, (pts[t][0] + ox, pts[t][1] + oy),
                      (pts[t + 1][0] + ox, pts[t + 1][1] + oy), (0, 255, 0), 3)
    for a, b in [(5, 9), (9, 13), (13, 17), (0, 5), (0, 17)]:
        cv2.line(white, (pts[a][0] + ox, pts[a][1] + oy),
                  (pts[b][0] + ox, pts[b][1] + oy), (0, 255, 0), 3)
    for i in range(21):
        cv2.circle(white, (pts[i][0] + ox, pts[i][1] + oy), 2, (0, 0, 255), 1)


def _resolve_character(pts, ch1, ch2):
    """Port of the original model's cascade of geometric tie-breakers.
    ch1/ch2 are the CNN's top-2 predicted class indices; pts is the
    21-point hand landmark list. Returns the final resolved character
    (or a control token: 'next', 'Backspace', ' ')."""

    def d(i, j):
        return _distance(pts[i], pts[j])

    pl = [ch1, ch2]

    l = [[5, 2], [5, 3], [3, 5], [3, 6], [3, 0], [3, 2], [6, 4], [6, 1], [6, 2], [6, 6], [6, 7], [6, 0], [6, 5],
         [4, 1], [1, 0], [1, 1], [6, 3], [1, 6], [5, 6], [5, 1], [4, 5], [1, 4], [1, 5], [2, 0], [2, 6], [4, 6],
         [1, 0], [5, 7], [1, 6], [6, 1], [7, 6], [2, 5], [7, 1], [5, 4], [7, 0], [7, 5], [7, 2]]
    if pl in l:
        if pts[6][1] < pts[8][1] and pts[10][1] < pts[12][1] and pts[14][1] < pts[16][1] and pts[18][1] < pts[20][1]:
            ch1 = 0

    l = [[2, 2], [2, 1]]
    if pl in l:
        if pts[5][0] < pts[4][0]:
            ch1 = 0

    l = [[0, 0], [0, 6], [0, 2], [0, 5], [0, 1], [0, 7], [5, 2], [7, 6], [7, 1]]
    pl = [ch1, ch2]
    if pl in l:
        if (pts[0][0] > pts[8][0] and pts[0][0] > pts[4][0] and pts[0][0] > pts[12][0] and pts[0][0] > pts[16][0]
                and pts[0][0] > pts[20][0]) and pts[5][0] > pts[4][0]:
            ch1 = 2

    l = [[6, 0], [6, 6], [6, 2]]
    pl = [ch1, ch2]
    if pl in l:
        if d(8, 16) < 52:
            ch1 = 2

    l = [[1, 4], [1, 5], [1, 6], [1, 3], [1, 0]]
    pl = [ch1, ch2]
    if pl in l:
        if (pts[6][1] > pts[8][1] and pts[14][1] < pts[16][1] and pts[18][1] < pts[20][1] and pts[0][0] < pts[8][0]
                and pts[0][0] < pts[12][0] and pts[0][0] < pts[16][0] and pts[0][0] < pts[20][0]):
            ch1 = 3

    l = [[4, 6], [4, 1], [4, 5], [4, 3], [4, 7]]
    pl = [ch1, ch2]
    if pl in l:
        if pts[4][0] > pts[0][0]:
            ch1 = 3

    l = [[5, 3], [5, 0], [5, 7], [5, 4], [5, 2], [5, 1], [5, 5]]
    pl = [ch1, ch2]
    if pl in l:
        if pts[2][1] + 15 < pts[16][1]:
            ch1 = 3

    l = [[6, 4], [6, 1], [6, 2]]
    pl = [ch1, ch2]
    if pl in l:
        if d(4, 11) > 55:
            ch1 = 4

    l = [[1, 4], [1, 6], [1, 1]]
    pl = [ch1, ch2]
    if pl in l:
        if d(4, 11) > 50 and (pts[6][1] > pts[8][1] and pts[10][1] < pts[12][1] and pts[14][1] < pts[16][1]
                               and pts[18][1] < pts[20][1]):
            ch1 = 4

    l = [[3, 6], [3, 4]]
    pl = [ch1, ch2]
    if pl in l:
        if pts[4][0] < pts[0][0]:
            ch1 = 4

    l = [[2, 2], [2, 5], [2, 4]]
    pl = [ch1, ch2]
    if pl in l:
        if pts[1][0] < pts[12][0]:
            ch1 = 4

    l = [[3, 6], [3, 5], [3, 4]]
    pl = [ch1, ch2]
    if pl in l:
        if (pts[6][1] > pts[8][1] and pts[10][1] < pts[12][1] and pts[14][1] < pts[16][1] and pts[18][1] < pts[20][1]
                and pts[4][1] > pts[10][1]):
            ch1 = 5

    l = [[3, 2], [3, 1], [3, 6]]
    pl = [ch1, ch2]
    if pl in l:
        if (pts[4][1] + 17 > pts[8][1] and pts[4][1] + 17 > pts[12][1] and pts[4][1] + 17 > pts[16][1]
                and pts[4][1] + 17 > pts[20][1]):
            ch1 = 5

    l = [[4, 4], [4, 5], [4, 2], [7, 5], [7, 6], [7, 0]]
    pl = [ch1, ch2]
    if pl in l:
        if pts[4][0] > pts[0][0]:
            ch1 = 5

    l = [[0, 2], [0, 6], [0, 1], [0, 5], [0, 0], [0, 7], [0, 4], [0, 3], [2, 7]]
    pl = [ch1, ch2]
    if pl in l:
        if pts[0][0] < pts[8][0] and pts[0][0] < pts[12][0] and pts[0][0] < pts[16][0] and pts[0][0] < pts[20][0]:
            ch1 = 5

    l = [[5, 7], [5, 2], [5, 6]]
    pl = [ch1, ch2]
    if pl in l:
        if pts[3][0] < pts[0][0]:
            ch1 = 7

    l = [[4, 6], [4, 2], [4, 4], [4, 1], [4, 5], [4, 7]]
    pl = [ch1, ch2]
    if pl in l:
        if pts[6][1] < pts[8][1]:
            ch1 = 7

    l = [[6, 7], [0, 7], [0, 1], [0, 0], [6, 4], [6, 6], [6, 5], [6, 1]]
    pl = [ch1, ch2]
    if pl in l:
        if pts[18][1] > pts[20][1]:
            ch1 = 7

    l = [[0, 4], [0, 2], [0, 3], [0, 1], [0, 6]]
    pl = [ch1, ch2]
    if pl in l:
        if pts[5][0] > pts[16][0]:
            ch1 = 6

    l = [[7, 2]]
    pl = [ch1, ch2]
    if pl in l:
        if pts[18][1] < pts[20][1] and pts[8][1] < pts[10][1]:
            ch1 = 6

    l = [[2, 1], [2, 2], [2, 6], [2, 7], [2, 0]]
    pl = [ch1, ch2]
    if pl in l:
        if d(8, 16) > 50:
            ch1 = 6

    l = [[4, 6], [4, 2], [4, 1], [4, 4]]
    pl = [ch1, ch2]
    if pl in l:
        if d(4, 11) < 60:
            ch1 = 6

    l = [[1, 4], [1, 6], [1, 0], [1, 2]]
    pl = [ch1, ch2]
    if pl in l:
        if pts[5][0] - pts[4][0] - 15 > 0:
            ch1 = 6

    l = [[5, 0], [5, 1], [5, 4], [5, 5], [5, 6], [6, 1], [7, 6], [0, 2], [7, 1], [7, 4], [6, 6], [7, 2], [5, 0],
         [6, 3], [6, 4], [7, 5], [7, 2]]
    pl = [ch1, ch2]
    if pl in l:
        if pts[6][1] > pts[8][1] and pts[10][1] > pts[12][1] and pts[14][1] > pts[16][1] and pts[18][1] > pts[20][1]:
            ch1 = 1

    l = [[6, 1], [6, 0], [0, 3], [6, 4], [2, 2], [0, 6], [6, 2], [7, 6], [4, 6], [4, 1], [4, 2], [0, 2], [7, 1],
         [7, 4], [6, 6], [7, 2], [7, 5], [7, 2]]
    pl = [ch1, ch2]
    if pl in l:
        if pts[6][1] < pts[8][1] and pts[10][1] > pts[12][1] and pts[14][1] > pts[16][1] and pts[18][1] > pts[20][1]:
            ch1 = 1

    l = [[6, 1], [6, 0], [4, 2], [4, 1], [4, 6], [4, 4]]
    pl = [ch1, ch2]
    if pl in l:
        if pts[10][1] > pts[12][1] and pts[14][1] > pts[16][1] and pts[18][1] > pts[20][1]:
            ch1 = 1

    l = [[5, 0], [3, 4], [3, 0], [3, 1], [3, 5], [5, 5], [5, 4], [5, 1], [7, 6]]
    pl = [ch1, ch2]
    if pl in l:
        if ((pts[6][1] > pts[8][1] and pts[10][1] < pts[12][1] and pts[14][1] < pts[16][1] and pts[18][1] < pts[20][1])
                and (pts[2][0] < pts[0][0]) and pts[4][1] > pts[14][1]):
            ch1 = 1

    l = [[4, 1], [4, 2], [4, 4]]
    pl = [ch1, ch2]
    if pl in l:
        if d(4, 11) < 50 and (pts[6][1] > pts[8][1] and pts[10][1] < pts[12][1] and pts[14][1] < pts[16][1]
                               and pts[18][1] < pts[20][1]):
            ch1 = 1

    l = [[3, 4], [3, 0], [3, 1], [3, 5], [3, 6]]
    pl = [ch1, ch2]
    if pl in l:
        if ((pts[6][1] > pts[8][1] and pts[10][1] < pts[12][1] and pts[14][1] < pts[16][1] and pts[18][1] < pts[20][1])
                and (pts[2][0] < pts[0][0]) and pts[14][1] < pts[4][1]):
            ch1 = 1

    l = [[6, 6], [6, 4], [6, 1], [6, 2]]
    pl = [ch1, ch2]
    if pl in l:
        if pts[5][0] - pts[4][0] - 15 < 0:
            ch1 = 1

    l = [[5, 4], [5, 5], [5, 1], [0, 3], [0, 7], [5, 0], [0, 2], [6, 2], [7, 5], [7, 1], [7, 6], [7, 7]]
    pl = [ch1, ch2]
    if pl in l:
        if pts[6][1] < pts[8][1] and pts[10][1] < pts[12][1] and pts[14][1] < pts[16][1] and pts[18][1] > pts[20][1]:
            ch1 = 1

    l = [[1, 5], [1, 7], [1, 1], [1, 6], [1, 3], [1, 0]]
    pl = [ch1, ch2]
    if pl in l:
        if (pts[4][0] < pts[5][0] + 15) and (pts[6][1] < pts[8][1] and pts[10][1] < pts[12][1]
                                              and pts[14][1] < pts[16][1] and pts[18][1] > pts[20][1]):
            ch1 = 7

    l = [[5, 5], [5, 0], [5, 4], [5, 1], [4, 6], [4, 1], [7, 6], [3, 0], [3, 5]]
    pl = [ch1, ch2]
    if pl in l:
        if ((pts[6][1] > pts[8][1] and pts[10][1] > pts[12][1] and pts[14][1] < pts[16][1] and pts[18][1] < pts[20][1])
                and pts[4][1] > pts[14][1]):
            ch1 = 1

    fg = 13
    l = [[3, 5], [3, 0], [3, 6], [5, 1], [4, 1], [2, 0], [5, 0], [5, 5]]
    pl = [ch1, ch2]
    if pl in l:
        if (not (pts[0][0] + fg < pts[8][0] and pts[0][0] + fg < pts[12][0] and pts[0][0] + fg < pts[16][0]
                 and pts[0][0] + fg < pts[20][0])
                and not (pts[0][0] > pts[8][0] and pts[0][0] > pts[12][0] and pts[0][0] > pts[16][0]
                         and pts[0][0] > pts[20][0])
                and d(4, 11) < 50):
            ch1 = 1

    l = [[5, 0], [5, 5], [0, 1]]
    pl = [ch1, ch2]
    if pl in l:
        if pts[6][1] > pts[8][1] and pts[10][1] > pts[12][1] and pts[14][1] > pts[16][1]:
            ch1 = 1

    # ---- subgroup disambiguation ----
    if ch1 == 0:
        ch1 = "S"
        if pts[4][0] < pts[6][0] and pts[4][0] < pts[10][0] and pts[4][0] < pts[14][0] and pts[4][0] < pts[18][0]:
            ch1 = "A"
        if (pts[4][0] > pts[6][0] and pts[4][0] < pts[10][0] and pts[4][0] < pts[14][0] and pts[4][0] < pts[18][0]
                and pts[4][1] < pts[14][1] and pts[4][1] < pts[18][1]):
            ch1 = "T"
        if pts[4][1] > pts[8][1] and pts[4][1] > pts[12][1] and pts[4][1] > pts[16][1] and pts[4][1] > pts[20][1]:
            ch1 = "E"
        if pts[4][0] > pts[6][0] and pts[4][0] > pts[10][0] and pts[4][0] > pts[14][0] and pts[4][1] < pts[18][1]:
            ch1 = "M"
        if pts[4][0] > pts[6][0] and pts[4][0] > pts[10][0] and pts[4][1] < pts[18][1] and pts[4][1] < pts[14][1]:
            ch1 = "N"

    if ch1 == 2:
        ch1 = "C" if d(12, 4) > 42 else "O"

    if ch1 == 3:
        ch1 = "G" if d(8, 12) > 72 else "H"

    if ch1 == 7:
        ch1 = "Y" if d(8, 4) > 42 else "J"

    if ch1 == 4:
        ch1 = "L"

    if ch1 == 6:
        ch1 = "X"

    if ch1 == 5:
        if pts[4][0] > pts[12][0] and pts[4][0] > pts[16][0] and pts[4][0] > pts[20][0]:
            ch1 = "Z" if pts[8][1] < pts[5][1] else "Q"
        else:
            ch1 = "P"

    if ch1 == 1:
        if pts[6][1] > pts[8][1] and pts[10][1] > pts[12][1] and pts[14][1] > pts[16][1] and pts[18][1] > pts[20][1]:
            ch1 = "B"
        if pts[6][1] > pts[8][1] and pts[10][1] < pts[12][1] and pts[14][1] < pts[16][1] and pts[18][1] < pts[20][1]:
            ch1 = "D"
        if pts[6][1] < pts[8][1] and pts[10][1] > pts[12][1] and pts[14][1] > pts[16][1] and pts[18][1] > pts[20][1]:
            ch1 = "F"
        if pts[6][1] < pts[8][1] and pts[10][1] < pts[12][1] and pts[14][1] < pts[16][1] and pts[18][1] > pts[20][1]:
            ch1 = "I"
        if pts[6][1] > pts[8][1] and pts[10][1] > pts[12][1] and pts[14][1] > pts[16][1] and pts[18][1] < pts[20][1]:
            ch1 = "W"
        if (pts[6][1] > pts[8][1] and pts[10][1] > pts[12][1] and pts[14][1] < pts[16][1] and pts[18][1] < pts[20][1]
                and pts[4][1] < pts[9][1]):
            ch1 = "K"
        if (d(8, 12) - d(6, 10) < 8) and (pts[6][1] > pts[8][1] and pts[10][1] > pts[12][1]
                                           and pts[14][1] < pts[16][1] and pts[18][1] < pts[20][1]):
            ch1 = "U"
        if (d(8, 12) - d(6, 10) >= 8) and (pts[6][1] > pts[8][1] and pts[10][1] > pts[12][1]
                                            and pts[14][1] < pts[16][1] and pts[18][1] < pts[20][1]) and (pts[4][1] > pts[9][1]):
            ch1 = "V"
        if (pts[8][0] > pts[12][0]) and (pts[6][1] > pts[8][1] and pts[10][1] > pts[12][1]
                                          and pts[14][1] < pts[16][1] and pts[18][1] < pts[20][1]):
            ch1 = "R"

    if ch1 in (1, "E", "S", "X", "Y", "B"):
        if pts[6][1] > pts[8][1] and pts[10][1] < pts[12][1] and pts[14][1] < pts[16][1] and pts[18][1] > pts[20][1]:
            ch1 = " "

    if ch1 in ("E", "Y", "B"):
        if (pts[4][0] < pts[5][0]) and (pts[6][1] > pts[8][1] and pts[10][1] > pts[12][1]
                                         and pts[14][1] > pts[16][1] and pts[18][1] > pts[20][1]):
            ch1 = "next"

    if ch1 in ("Next", "B", "C", "H", "F", "X"):
        if ((pts[0][0] > pts[8][0] and pts[0][0] > pts[12][0] and pts[0][0] > pts[16][0] and pts[0][0] > pts[20][0])
                and (pts[4][1] < pts[8][1] and pts[4][1] < pts[12][1] and pts[4][1] < pts[16][1] and pts[4][1] < pts[20][1])
                and (pts[4][1] < pts[6][1] and pts[4][1] < pts[10][1] and pts[4][1] < pts[14][1] and pts[4][1] < pts[18][1])):
            ch1 = "Backspace"

    return ch1


class FramePredictor:
    """One instance per process (created lazily by the view). Call
    .predict(frame_bgr) once per incoming frame — it does its own hand
    detection, crop, skeleton drawing, and CNN inference, and returns
    the resolved character for that single frame."""

    def __init__(self):
        self.model = get_model()
        self.hd_outer, self.hd_inner = get_hand_detectors()
        white = cv2.imread(WHITE_CANVAS_PATH)
        if white is None:
            # Fall back to a plain white canvas if white.jpg wasn't copied over
            white = np.full((CANVAS_SIZE, CANVAS_SIZE, 3), 255, dtype=np.uint8)
        self._blank_canvas = white

    def predict(self, frame_bgr):
        """Returns {"char": str | None, "confidence": float | None,
        "landmarks": list | None}. char/landmarks are None when no hand
        is found in the frame. landmarks are [x, y] pairs in the
        *original, unflipped* frame's coordinate space, so the frontend
        can draw them straight onto the live webcam feed."""
        frame = cv2.flip(frame_bgr, 1)

        # findHands() ALWAYS returns a (hands, img) tuple regardless of
        # draw=True/False — unpack both return values or hands[0] silently
        # grabs the whole hands list instead of a hand dict.
        hands, _ = self.hd_outer.findHands(frame, draw=False, flipType=True)
        if not hands:
            logger.debug("no hand found in outer frame")
            return {"char": None, "confidence": None, "landmarks": None}

        hand = hands[0]
        x, y, w, h = hand["bbox"]
        H, W = frame.shape[:2]
        y1, y2 = max(0, y - OFFSET), min(H, y + h + OFFSET)
        x1, x2 = max(0, x - OFFSET), min(W, x + w + OFFSET)
        crop = frame[y1:y2, x1:x2]
        if crop.size == 0:
            logger.debug("empty crop, bbox=%s frame=%sx%s", hand["bbox"], W, H)
            return {"char": None, "confidence": None, "landmarks": None}

        handz, _ = self.hd_inner.findHands(crop, draw=False, flipType=True)
        if not handz:
            logger.debug("no hand found in cropped region")
            return {"char": None, "confidence": None, "landmarks": None}

        pts = handz[0]["lmList"]
        if len(pts) != 21:
            logger.warning("expected 21 landmarks, got %d", len(pts))
            return {"char": None, "confidence": None, "landmarks": None}

        white = self._blank_canvas.copy()
        ox = ((CANVAS_SIZE - w) // 2) - 15
        oy = ((CANVAS_SIZE - h) // 2) - 15
        _draw_skeleton(pts, white, ox, oy)

        batch = white.reshape(1, CANVAS_SIZE, CANVAS_SIZE, 3)
        prob = np.array(self.model.predict(batch, verbose=0)[0], dtype="float32")
        logger.debug("model output shape=%s", prob.shape)
        confidence = float(np.max(prob)) * 100

        ch1 = int(np.argmax(prob))
        prob[ch1] = 0
        ch2 = int(np.argmax(prob))

        char = _resolve_character(pts, ch1, ch2)
        logger.debug("ch1=%s ch2=%s resolved=%s confidence=%.1f", ch1, ch2, char, confidence)

        # Re-base landmarks from crop-local coords back to the full,
        # flipped frame — that's the space the frontend's <canvas>
        # overlay will actually be drawing on top of.
        landmarks = [[p[0] + x1, p[1] + y1] for p in pts]

        return {"char": char, "confidence": round(confidence, 2), "landmarks": landmarks}