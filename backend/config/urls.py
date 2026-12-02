from django.urls import path

from chat_api.views import BreadboardDetectionView, ChatView

# added
urlpatterns = [
    path("api/chat/", ChatView.as_view(), name="chat"),
    path(
        "api/breadboard/detect/",
        BreadboardDetectionView.as_view(),
        name="breadboard-detect",
    ),
]
