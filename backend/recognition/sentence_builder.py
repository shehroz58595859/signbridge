from ai.suggestions import get_suggestions


class SentenceBuilder:

    def __init__(self):

        self.current_word = ""
        self.sentence = ""

        # Stability detection
        self.last_prediction = ""
        self.repeat_count = 0
        self.required_frames = 3

        # State
        self.ready_for_next = True

    # ==================================================

    def process(self, prediction):

        # -------------------------
        # No hand detected
        # -------------------------

        if prediction is None or prediction == "":

            self.ready_for_next = True
            self.last_prediction = ""
            self.repeat_count = 0

            return self._response("")

        # -------------------------
        # Ignore until hand leaves
        # -------------------------

        if not self.ready_for_next:

            return self._response(prediction)

        # -------------------------
        # Count stable frames
        # -------------------------

        if prediction == self.last_prediction:

            self.repeat_count += 1

        else:

            self.last_prediction = prediction
            self.repeat_count = 1

        # -------------------------
        # Not stable yet
        # -------------------------

        if self.repeat_count < self.required_frames:

            return self._response(prediction)

        # -------------------------
        # Accept gesture
        # -------------------------

        self.ready_for_next = False
        self.repeat_count = 0

        # ==================================================
        # LETTER
        # ==================================================

        if len(prediction) == 1 and prediction.isalpha():

            self.current_word += prediction

        # ==================================================
        # NEXT
        # ==================================================

        elif prediction.lower() == "next":

            if self.current_word:

                if self.sentence:

                    self.sentence += " "

                self.sentence += self.current_word

                self.current_word = ""

        # ==================================================
        # SPACE
        # ==================================================

        elif prediction == " ":

            if self.current_word:

                if self.sentence:

                    self.sentence += " "

                self.sentence += self.current_word

                self.current_word = ""

        # ==================================================
        # BACKSPACE
        # ==================================================

        elif prediction == "Backspace":

            if self.current_word:

                self.current_word = self.current_word[:-1]

            elif self.sentence:

                self.sentence = self.sentence[:-1]

        return self._response(prediction)

    # ==================================================

    def apply_suggestion(self, word):

        if not word:
            return

        if self.sentence:

            self.sentence += " "

        self.sentence += word

        self.current_word = ""

    # ==================================================

    def clear(self):

        self.current_word = ""
        self.sentence = ""

        self.last_prediction = ""
        self.repeat_count = 0

        self.ready_for_next = True

    # ==================================================

    def _response(self, prediction):

        if self.current_word:

            suggestions = get_suggestions(self.current_word)

        else:

            suggestions = []

        return {

            "prediction": prediction,

            "current_word": self.current_word,

            "sentence": self.sentence,

            "suggestions": suggestions

        }