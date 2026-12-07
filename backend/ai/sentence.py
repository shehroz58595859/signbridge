"""
Stateful SentenceBuilder for ASL sign language stream recognition.

HOW LETTER ENTRY WORKS:
- You perform a sign (e.g. "A") and hold it still.
- The system waits for HOLD_FRAMES consecutive identical frames before
  accepting it as a real letter. At 400ms/frame that's ~2 seconds.
- After acceptance the letter is locked out — the SAME letter won't be
  added again no matter how long you hold it.
- To type the next letter you must change your gesture or lower your
  hand for at least one frame (prediction == "").
- This means: sign A → hold still → system adds A → change gesture →
  sign B → hold still → system adds B, etc.
"""
from .suggestions import get_suggestions


# Number of consecutive identical frames before a letter is committed.
# At 400ms/frame: 5 frames = ~2 seconds hold time.
HOLD_FRAMES = 5


class SentenceBuilder:
    def __init__(self, hold_frames=HOLD_FRAMES):
        self.current_word = ""
        self.sentence = ""

        # Debounce state
        self.last_prediction = ""
        self.hold_count = 0          # how many frames this gesture has been held
        self.hold_frames = hold_frames

        # Once a gesture is committed, lock it until hand changes
        self.locked = False

    # ------------------------------------------------------------------

    def process(self, prediction):
        """
        Process one frame's prediction.
        Returns a dict with prediction, current_word, sentence, suggestions.
        """
        if isinstance(prediction, int):
            group_map = {0: "A", 1: "B", 2: "C", 3: "H", 4: "L", 5: "P", 6: "X", 7: "Y"}
            prediction = group_map.get(prediction, "")

        if prediction is not None and not isinstance(prediction, str):
            prediction = str(prediction)

        # --- No hand detected ---
        if not prediction:
            self.locked = False
            self.last_prediction = ""
            self.hold_count = 0
            return self._response("")

        # --- Gesture changed ---
        if prediction != self.last_prediction:
            self.last_prediction = prediction
            self.hold_count = 1
            self.locked = False          # unlock for the new gesture
            return self._response(prediction)

        # --- Same gesture as before ---

        if self.locked:
            # Already committed this gesture — ignore repeated frames
            return self._response(prediction)

        self.hold_count += 1

        if self.hold_count < self.hold_frames:
            # Still building up — not committed yet
            return self._response(prediction)

        # ----- COMMIT the gesture -----
        self.locked = True
        self.hold_count = 0

        if isinstance(prediction, str) and len(prediction) == 1 and prediction.isalpha():
            self.current_word += prediction.upper()

        elif isinstance(prediction, str) and prediction.lower() in ("next", " "):
            if self.current_word:
                if self.sentence:
                    self.sentence += " "
                self.sentence += self.current_word
                self.current_word = ""

        elif prediction == "Backspace":
            if self.current_word:
                self.current_word = self.current_word[:-1]
            elif self.sentence:
                self.sentence = self.sentence[:-1]

        return self._response(prediction)

    # ------------------------------------------------------------------

    def apply_suggestion(self, word):
        if not word:
            return
        if self.sentence:
            self.sentence += " "
        self.sentence += word.upper()
        self.current_word = ""

    def clear(self):
        self.current_word = ""
        self.sentence = ""
        self.last_prediction = ""
        self.hold_count = 0
        self.locked = False

    @property
    def full_text(self):
        if self.sentence and self.current_word:
            return f"{self.sentence} {self.current_word}"
        return self.sentence or self.current_word

    def _response(self, prediction):
        suggestions = get_suggestions(self.current_word) if self.current_word else []
        return {
            "prediction": prediction,
            "current_word": self.current_word,
            "sentence": self.full_text,
            "suggestions": suggestions,
        }