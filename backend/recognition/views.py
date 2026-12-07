import base64
import traceback

import cv2
import numpy as np

from rest_framework.decorators import api_view
from rest_framework.response import Response

from ai.predictor import FramePredictor
from .sentence_builder import SentenceBuilder


# -------------------------------------------------------
# Initialize once
# -------------------------------------------------------

predictor = FramePredictor()
sentence_builder = SentenceBuilder()


# -------------------------------------------------------
# Test API
# -------------------------------------------------------

@api_view(["GET"])
def test_api(request):

    return Response({

        "message": "SignBridge API is working!"

    })


# -------------------------------------------------------
# Recognition API
# -------------------------------------------------------

@api_view(["POST"])
def recognize_sign(request):

    image = request.data.get("image")

    if not image:

        return Response(

            {"error": "No image received."},

            status=400

        )

    try:

        # ---------------------------------------------
        # Remove Base64 header
        # ---------------------------------------------

        if "," in image:

            image = image.split(",")[1]

        image_bytes = base64.b64decode(image)

        np_arr = np.frombuffer(image_bytes, np.uint8)

        frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

        if frame is None:

            return Response(

                {"error": "Invalid image"},

                status=400

            )

        # ---------------------------------------------
        # Predict Sign
        # ---------------------------------------------

        result = predictor.predict(frame)

        prediction = result.get("char", "")

        confidence = result.get("confidence", 0)

        # ---------------------------------------------
        # Build sentence
        # IMPORTANT:
        # Always call process(), even if prediction=""
        # ---------------------------------------------

        data = sentence_builder.process(prediction)

        # ---------------------------------------------
        # Debug (optional)
        # ---------------------------------------------

        print("-----------------------------------")
        print("Prediction :", prediction)
        print("Current    :", data["current_word"])
        print("Sentence   :", data["sentence"])
        print("Suggestions:", data["suggestions"])
        print("-----------------------------------")

        # ---------------------------------------------
        # Response
        # ---------------------------------------------

        return Response({

            "prediction": data["prediction"],

            "confidence": confidence,

            "current_word": data["current_word"],

            "sentence": data["sentence"],

            "suggestions": data["suggestions"]

        })

    except Exception as e:

        traceback.print_exc()

        return Response(

            {

                "error": str(e)

            },

            status=500

        )


# -------------------------------------------------------
# Clear Sentence
# -------------------------------------------------------

@api_view(["POST"])
def clear_sentence(request):

    sentence_builder.clear()

    return Response({

        "success": True,

        "sentence": "",

        "current_word": "",

        "suggestions": []

    })


# -------------------------------------------------------
# Apply Suggestion
# -------------------------------------------------------

@api_view(["POST"])
def apply_suggestion(request):

    word = request.data.get("word", "").strip()

    if word:

        sentence_builder.apply_suggestion(word)

    return Response({

        "sentence": sentence_builder.sentence,

        "current_word": sentence_builder.current_word,

        "suggestions": []

    })