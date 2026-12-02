import logging
import os

from rest_framework import status
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .providers.factory import ProviderConfigurationError, get_provider
from .providers.roboflow_provider import detect_photo
from .validation import parse_chat_request, read_image

logger = logging.getLogger(__name__)


class ChatView(APIView):
    parser_classes = [MultiPartParser]

    def post(self, request):
        chat_request = parse_chat_request(request.data, request.FILES)
        try:
            provider = get_provider()
        except ProviderConfigurationError as exc:
            logger.error("AI provider configuration error: %s", exc)
            return Response(
                {"error": "AI service is not configured."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        try:
            reply = provider.reply(chat_request)
        except Exception as exc:
            logger.warning("AI provider request failed: %s", type(exc).__name__)
            return Response(
                {"error": "AI service could not complete the request."},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        return Response({"reply": reply})


# added
class BreadboardDetectionView(APIView):
    parser_classes = [MultiPartParser]

    def post(self, request):
        photo = read_image(request.FILES.get("photo"), "photo")
        api_key = os.environ.get("ROBOFLOW_API_KEY", "").strip()
        if not api_key:
            return Response(
                {"error": "Set ROBOFLOW_API_KEY on the backend to run NewBreadboard."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        try:
            result = detect_photo(photo, api_key)
        except (OSError, KeyError, TypeError, ValueError) as exc:
            logger.warning("Roboflow detection failed: %s", type(exc).__name__)
            return Response(
                {"error": "Roboflow could not analyze the photo."},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        return Response(result)
