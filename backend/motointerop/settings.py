import os
from pathlib import Path
from dotenv import load_dotenv
from datetime import timedelta
BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")
SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "dev-only-change-me")
DEBUG = os.getenv("DJANGO_DEBUG", "True").lower() == "true"
ALLOWED_HOSTS = os.getenv("DJANGO_ALLOWED_HOSTS", "127.0.0.1,localhost").split(",")
INSTALLED_APPS = [
    "django.contrib.admin","django.contrib.auth","django.contrib.contenttypes",
    "django.contrib.sessions","django.contrib.messages","django.contrib.staticfiles",
    "corsheaders","rest_framework","rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
    "anymail",
    "api",
]
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware","corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware","django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware","django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware","django.middleware.clickjacking.XFrameOptionsMiddleware",
]
ROOT_URLCONF = "motointerop.urls"
TEMPLATES = [{"BACKEND":"django.template.backends.django.DjangoTemplates","DIRS":[],"APP_DIRS":True,
"OPTIONS":{"context_processors":["django.template.context_processors.request","django.contrib.auth.context_processors.auth","django.contrib.messages.context_processors.messages"]}}]
WSGI_APPLICATION = "motointerop.wsgi.application"
ASGI_APPLICATION = "motointerop.asgi.application"
DATABASES = {"default":{"ENGINE":"django.db.backends.sqlite3","NAME":BASE_DIR/"db.sqlite3"}}
AUTH_PASSWORD_VALIDATORS = [
 {"NAME":"django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
 {"NAME":"django.contrib.auth.password_validation.MinimumLengthValidator"},
 {"NAME":"django.contrib.auth.password_validation.CommonPasswordValidator"},
 {"NAME":"django.contrib.auth.password_validation.NumericPasswordValidator"},
]
LANGUAGE_CODE="en-us"; TIME_ZONE="Africa/Nairobi"; USE_I18N=True; USE_TZ=True
STATIC_URL="static/"; STATIC_ROOT=BASE_DIR/"staticfiles"; MEDIA_URL="media/"; MEDIA_ROOT=BASE_DIR/"media"
DEFAULT_AUTO_FIELD="django.db.models.BigAutoField"
CORS_ALLOWED_ORIGINS=os.getenv("CORS_ALLOWED_ORIGINS","http://localhost:5173").split(",")
REST_FRAMEWORK={
 "DEFAULT_AUTHENTICATION_CLASSES":("rest_framework_simplejwt.authentication.JWTAuthentication",),
 "DEFAULT_PERMISSION_CLASSES":("rest_framework.permissions.IsAuthenticated",),
 "DEFAULT_THROTTLE_CLASSES":("rest_framework.throttling.AnonRateThrottle","rest_framework.throttling.UserRateThrottle"),
 "DEFAULT_THROTTLE_RATES": {
    "anon": "120/hour",
    "user": "1200/hour",
    "register": "5/hour",
    "login": "10/min",
    "password_reset": "5/hour",
    "password_reset_confirm": "10/hour",
    "email_verification": "5/hour",
    "mfa_enrolment": "5/hour",
    "mfa_verify": "10/min",
    "mfa_recovery": "5/hour",
},
}
# Password reset security: links expire after one hour.
PASSWORD_RESET_TIMEOUT = 3600
EMAIL_VERIFICATION_TIMEOUT = 3600
SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=60),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "UPDATE_LAST_LOGIN": True,
}

# Production safeguards. Configure a real secret, HTTPS proxy and trusted hosts
# through environment variables before setting DJANGO_DEBUG=False.
if not DEBUG:
    if SECRET_KEY == "dev-only-change-me" or len(SECRET_KEY) < 50:
        raise RuntimeError("Set a strong DJANGO_SECRET_KEY before production.")
    if not ALLOWED_HOSTS or ALLOWED_HOSTS == [""]:
        raise RuntimeError("Set DJANGO_ALLOWED_HOSTS before production.")
    SECURE_SSL_REDIRECT = os.getenv("DJANGO_SECURE_SSL_REDIRECT", "True").lower() == "true"
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_CONTENT_TYPE_NOSNIFF = True
    SECURE_REFERRER_POLICY = "strict-origin-when-cross-origin"
    X_FRAME_OPTIONS = "DENY"
    SECURE_HSTS_SECONDS = int(os.getenv("DJANGO_HSTS_SECONDS", "31536000"))
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_HSTS_PRELOAD = True

# Email configuration — Mailgun via Django Anymail
DEFAULT_FROM_EMAIL = os.getenv(
    "DEFAULT_FROM_EMAIL",
    "MotoInterop <postmaster@sandboxdd264481800446c2a7a3071dbdb5d997.mailgun.org>",
)

EMAIL_BACKEND = os.getenv(
    "EMAIL_BACKEND",
    "django.core.mail.backends.console.EmailBackend"
    if DEBUG
    else "anymail.backends.mailgun.EmailBackend",
)

ANYMAIL = {
    "MAILGUN_API_KEY": os.getenv("MAILGUN_API_KEY", ""),
    "MAILGUN_SENDER_DOMAIN": os.getenv(
        "MAILGUN_SENDER_DOMAIN",
        "sandboxdd264481800446c2a7a3071dbdb5d997.mailgun.org",
    ),
    "MAILGUN_API_URL": os.getenv(
        "MAILGUN_API_URL",
        "https://api.mailgun.net/v3",
    ),
}
AT_ENVIRONMENT=os.getenv("AT_ENVIRONMENT","sandbox")
AT_USERNAME=os.getenv("AT_USERNAME","")
AT_API_KEY=os.getenv("AT_API_KEY","")
AT_SENDER_ID=os.getenv("AT_SENDER_ID","")
