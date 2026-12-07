from django.contrib.auth import get_user_model, login, logout
from django.contrib.auth.forms import AuthenticationForm, UserCreationForm
from django.db import IntegrityError, transaction
from django.http import JsonResponse
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST


def session_response(request, status=200):
    user = request.user
    return JsonResponse(
        {"user": {"username": user.get_username()} if user.is_authenticated else None},
        status=status,
    )


@require_GET
@never_cache
@ensure_csrf_cookie
def session(request):
    return session_response(request)


@require_POST
def sign_up(request):
    form = UserCreationForm(request.POST)
    if not form.is_valid():
        return JsonResponse({"errors": form.errors}, status=400)
    try:
        with transaction.atomic():
            user = form.save()
    except IntegrityError:
        username = form.cleaned_data["username"]
        if not get_user_model().objects.filter(username=username).exists():
            raise
        return JsonResponse(
            {"errors": {"username": ["This username is already taken."]}}, status=400
        )
    login(request, user)
    return session_response(request, status=201)


@require_POST
def sign_in(request):
    form = AuthenticationForm(request, data=request.POST)
    if not form.is_valid():
        return JsonResponse({"errors": form.errors}, status=401)
    login(request, form.get_user())
    return session_response(request)


@require_POST
def sign_out(request):
    logout(request)
    return session_response(request)
