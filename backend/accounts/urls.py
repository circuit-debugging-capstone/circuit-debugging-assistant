from django.urls import path

from . import views

urlpatterns = [
    path("session/", views.session),
    path("sign-up/", views.sign_up),
    path("sign-in/", views.sign_in),
    path("sign-out/", views.sign_out),
]
