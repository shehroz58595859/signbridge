import base64
import logging
import traceback

import cv2
import numpy as np
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .predictor import FramePredictor
from .sentence import SentenceBuilder
from .suggestions import get_suggestions
from rest_framework import status
from .models import Profile, RecognitionHistory, UserSettings

logger = logging.getLogger(__name__)

_predictor = None
_sessions = {}


def _get_predictor():
    global _predictor
    if _predictor is None:
        _predictor = FramePredictor()
    return _predictor


def _get_sentence_builder(request):
    key = request.headers.get("X-Session-Id")
    if not key:
        if not request.session.session_key:
            request.session.save()
        key = request.session.session_key or "default"
    if key not in _sessions:
        _sessions[key] = SentenceBuilder()
    return _sessions[key]


def _decode_base64_image(data_url):
    try:
        if "," in data_url:
            data_url = data_url.split(",", 1)[1]
        img_bytes = base64.b64decode(data_url)
        arr = np.frombuffer(img_bytes, dtype=np.uint8)
        return cv2.imdecode(arr, cv2.IMREAD_COLOR)
    except Exception:
        return None


@api_view(["POST"])
def recognize(request):
    image_b64 = request.data.get("image")
    if not image_b64:
        return Response({"error": "image is required"}, status=400)

    try:
        frame = _decode_base64_image(image_b64)
        if frame is None:
            return Response({"error": "could not decode image"}, status=400)

        result = _get_predictor().predict(frame)
        char = result.get("char")
        confidence = result.get("confidence")

        builder = _get_sentence_builder(request)
        data = builder.process(char)

        return Response({
            "prediction": data["prediction"],
            "confidence": confidence,
            "current_word": data["current_word"],
            "sentence": data["sentence"],
            "suggestions": data["suggestions"],
        })
    except Exception:
        logger.error("recognize() failed:\n%s", traceback.format_exc())
        return Response({"error": "prediction failed, see server logs"}, status=500)


@api_view(["POST"])
def apply_suggestion(request):
    word = request.data.get("word")
    if not word:
        return Response({"error": "word is required"}, status=400)
    builder = _get_sentence_builder(request)
    builder.apply_suggestion(word)
    return Response({
        "sentence": builder.full_text,
        "current_word": builder.current_word,
        "suggestions": [],
    })


@api_view(["POST"])
def clear_sentence(request):
    builder = _get_sentence_builder(request)
    builder.clear()
    return Response({
        "sentence": "",
        "current_word": "",
        "suggestions": [],
    })
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response


@api_view(["GET", "PUT"])
@permission_classes([IsAuthenticated])
def profile_view(request):

    user = request.user

    # Get or create the user's profile
    profile, created = Profile.objects.get_or_create(
        user=user
    )

    # =========================
    # GET PROFILE
    # =========================

    if request.method == "GET":

        return Response({
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "phone": profile.phone,
            "date_joined": user.date_joined,
        })

    # =========================
    # UPDATE PROFILE
    # =========================

    if request.method == "PUT":

        username = request.data.get("username")
        email = request.data.get("email")
        first_name = request.data.get("first_name")
        last_name = request.data.get("last_name")
        phone = request.data.get("phone")

        # Update username
        if username is not None:
            user.username = username

        # Update email
        if email is not None:
            user.email = email

        # Update first name
        if first_name is not None:
            user.first_name = first_name

        # Update last name
        if last_name is not None:
            user.last_name = last_name

        user.save()

        # Update phone
        if phone is not None:
            profile.phone = phone
            profile.save()

        return Response({
            "message": "Profile updated successfully.",
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "phone": profile.phone,
            }
        }, status=status.HTTP_200_OK)
@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def history(request):

    # ==========================================
    # GET HISTORY
    # ==========================================

    if request.method == "GET":

        records = RecognitionHistory.objects.filter(
            user=request.user
        ).order_by("-created_at")

        history_data = []

        for record in records:
            history_data.append({
                "id": record.id,
                "recognized_text": record.recognized_text,
                "created_at": record.created_at,
            })

        return Response({
            "history": history_data
        })

    # ==========================================
    # SAVE HISTORY
    # ==========================================

    if request.method == "POST":

        recognized_text = request.data.get("recognized_text")

        if not recognized_text:
            return Response(
                {
                    "error": "recognized_text is required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        recognized_text = recognized_text.strip()

        if not recognized_text:
            return Response(
                {
                    "error": "recognized_text cannot be empty."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        record = RecognitionHistory.objects.create(
            user=request.user,
            recognized_text=recognized_text
        )

        return Response(
            {
                "message": "Recognition history saved successfully.",
                "history": {
                    "id": record.id,
                    "recognized_text": record.recognized_text,
                    "created_at": record.created_at,
                }
            },
            status=status.HTTP_201_CREATED
        )
@api_view(["GET", "PUT"])
@permission_classes([IsAuthenticated])
def settings_view(request):

    user = request.user

    # Get existing settings or create default settings
    settings, created = UserSettings.objects.get_or_create(
        user=user
    )

    # =========================
    # GET SETTINGS
    # =========================

    if request.method == "GET":

        return Response({
            "speech_enabled": settings.speech_enabled,
            "speech_language": settings.speech_language,
            "confidence_threshold": settings.confidence_threshold,
            "recognition_interval": settings.recognition_interval,
            "dark_mode": settings.dark_mode,
        })

    # =========================
    # UPDATE SETTINGS
    # =========================

    if request.method == "PUT":

        if "speech_enabled" in request.data:
            settings.speech_enabled = bool(
                request.data["speech_enabled"]
            )

        if "speech_language" in request.data:
            settings.speech_language = request.data[
                "speech_language"
            ]

        if "confidence_threshold" in request.data:
            settings.confidence_threshold = int(
                request.data["confidence_threshold"]
            )

        if "recognition_interval" in request.data:
            settings.recognition_interval = int(
                request.data["recognition_interval"]
            )

        if "dark_mode" in request.data:
            settings.dark_mode = bool(
                request.data["dark_mode"]
            )

        settings.save()

        return Response({
            "message": "Settings updated successfully.",
            "settings": {
                "speech_enabled": settings.speech_enabled,
                "speech_language": settings.speech_language,
                "confidence_threshold": settings.confidence_threshold,
                "recognition_interval": settings.recognition_interval,
                "dark_mode": settings.dark_mode,
            }
        }, status=status.HTTP_200_OK)


# -------------------------------------------------------
# Translation API
# -------------------------------------------------------

LANGUAGE_MAP = {
    "ur-PK": "ur",
    "ar-SA": "ar",
    "es-ES": "es",
    "fr-FR": "fr",
    "en-US": "en",
}


@api_view(["POST"])
def translate_text(request):

    text = request.data.get("text", "").strip()
    target_language = request.data.get("target_language", "en-US")

    if not text:
        return Response(
            {"error": "text is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # If target is English, no translation needed
    if target_language == "en-US":
        return Response({"translated_text": text})

    lang_code = LANGUAGE_MAP.get(target_language)

    if not lang_code:
        return Response(
            {"error": f"Unsupported language: {target_language}"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        from deep_translator import MyMemoryTranslator

        translated = MyMemoryTranslator(
            source="en-US", target=target_language
        ).translate(text)

        return Response({"translated_text": translated})

    except Exception as primary_error:
        logger.warning("MyMemoryTranslator failed, trying GoogleTranslator: %s", str(primary_error))
        try:
            from deep_translator import GoogleTranslator

            translated = GoogleTranslator(
                source="en", target=lang_code
            ).translate(text)

            return Response({"translated_text": translated})
        except Exception as fallback_error:
            logger.error("All translation engines failed: %s", str(fallback_error))
            return Response(
                {"error": f"Translation failed: {str(fallback_error)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )



# -------------------------------------------------------
# Text-to-Speech API (gTTS — works for ALL languages)
# -------------------------------------------------------

TTS_LANGUAGE_MAP = {
    "en-US": "en",
    "ur-PK": "ur",
    "ar-SA": "ar",
    "es-ES": "es",
    "fr-FR": "fr",
}


@api_view(["POST"])
def speak_text(request):

    text = request.data.get("text", "").strip()
    language = request.data.get("language", "en-US")

    if not text:
        return Response(
            {"error": "text is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    tts_lang = TTS_LANGUAGE_MAP.get(language, "en")

    try:
        import io
        import base64
        from gtts import gTTS

        tts = gTTS(text=text, lang=tts_lang)

        audio_buffer = io.BytesIO()
        tts.write_to_fp(audio_buffer)
        audio_buffer.seek(0)

        audio_base64 = base64.b64encode(
            audio_buffer.read()
        ).decode("utf-8")

        return Response({
            "audio": audio_base64,
            "content_type": "audio/mpeg",
        })

    except Exception as e:
        logger.error("TTS failed: %s", str(e))
        return Response(
            {"error": f"Text-to-speech failed: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )