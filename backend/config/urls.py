from django.urls import include, path

from chat_api.views import ChatView

urlpatterns = [
    path("api/auth/", include("accounts.urls")),
    path("api/chat/", ChatView.as_view(), name="chat"),
]
