from django.contrib.auth import get_user_model
from django.test import Client, TestCase


class AccountTests(TestCase):
    def setUp(self):
        self.client = Client(enforce_csrf_checks=True)
        self.session_url = "/api/auth/session/"
        self.credentials = {"username": "test_builder", "password": "solder-Pencil-27"}

    def post(self, action, data=None):
        return self.client.post(
            f"/api/auth/{action}/",
            data or {},
            HTTP_X_CSRFTOKEN=self.client.cookies["csrftoken"].value,
        )

    def signup_data(self):
        return {
            "username": self.credentials["username"],
            "password1": self.credentials["password"],
            "password2": self.credentials["password"],
        }

    def test_account_lifecycle(self):
        self.assertEqual(self.client.get(self.session_url).json(), {"user": None})
        user = {"username": self.credentials["username"]}
        created = self.post("sign-up", self.signup_data())
        self.assertEqual(created.status_code, 201)
        self.assertEqual(created.json(), {"user": user})
        self.assertEqual(self.client.get(self.session_url).json(), {"user": user})
        self.assertTrue(self.client.cookies["sessionid"]["httponly"])
        self.assertTrue(
            get_user_model().objects.get().check_password(self.credentials["password"])
        )

        self.post("sign-out")
        self.assertEqual(self.client.get(self.session_url).json(), {"user": None})
        rejected = self.post("sign-in", {**self.credentials, "password": "incorrect"})
        self.assertEqual(rejected.status_code, 401)
        self.assertIn("__all__", rejected.json()["errors"])
        self.assertEqual(self.client.get(self.session_url).json(), {"user": None})
        self.assertEqual(self.post("sign-in", self.credentials).json(), {"user": user})
        self.assertEqual(self.client.get(self.session_url).json(), {"user": user})

    def test_invalid_registration(self):
        self.client.get(self.session_url)
        for first, second in [
            ("short", "short"),
            ("long-enough-password", "different"),
        ]:
            result = self.post(
                "sign-up",
                {**self.signup_data(), "password1": first, "password2": second},
            )
            self.assertEqual(result.status_code, 400)
            self.assertIn("password2", result.json()["errors"])
        self.assertFalse(get_user_model().objects.exists())
        self.post("sign-up", self.signup_data())
        self.post("sign-out")
        duplicate = self.post("sign-up", self.signup_data())
        self.assertEqual(duplicate.status_code, 400)
        self.assertIn("username", duplicate.json()["errors"])
        self.assertEqual(self.client.get(self.session_url).json(), {"user": None})

    def test_account_changes_require_csrf(self):
        self.client.get(self.session_url)
        for action in ("sign-up", "sign-in", "sign-out"):
            self.assertEqual(self.client.post(f"/api/auth/{action}/").status_code, 403)

    def test_sign_in_requires_credentials(self):
        self.client.get(self.session_url)
        response = self.post("sign-in")
        self.assertEqual(response.status_code, 401)
        self.assertCountEqual(response.json()["errors"], ["username", "password"])

    def test_account_endpoints_reject_the_wrong_method(self):
        self.client.get(self.session_url)
        self.assertEqual(self.post("session").status_code, 405)
        for action in ("sign-up", "sign-in", "sign-out"):
            with self.subTest(action=action):
                response = self.client.get(f"/api/auth/{action}/")
                self.assertEqual(response.status_code, 405)
