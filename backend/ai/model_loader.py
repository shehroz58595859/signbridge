"""
Loads the CNN model and cvzone hand detectors exactly once per process
and hands out shared instances. Nothing else in the app should call
load_model() or HandDetector() directly — always go through here,
otherwise every request would reload a multi-hundred-MB model.
"""
from pathlib import Path
from keras.models import load_model
from cvzone.HandTrackingModule import HandDetector



BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "models" / "cnn8grps_rad1_model.h5"

_model = None
_hd_outer = None
_hd_inner = None


def get_model():
    global _model
    if _model is None:
        _model = load_model(MODEL_PATH)
    return _model


def get_hand_detectors():
    """
    Two detectors, matching the original app's two-pass approach:
    - hd_outer finds the hand's bounding box in the full frame
    - hd_inner re-detects landmarks inside the cropped hand region
      (landmarks are more accurate once the hand fills the crop)
    """
    global _hd_outer, _hd_inner
    if _hd_outer is None:
        _hd_outer = HandDetector(maxHands=1)
    if _hd_inner is None:
        _hd_inner = HandDetector(maxHands=1)
    return _hd_outer, _hd_inner