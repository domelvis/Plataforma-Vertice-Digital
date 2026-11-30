from .base import *  # noqa: F401,F403
from .base import SECRET_KEY, env_bool

DEBUG = False

if SECRET_KEY.startswith("insecure-"):
    raise RuntimeError("DJANGO_SECRET_KEY deve ser definido em produção.")

SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = env_bool("DJANGO_SSL_REDIRECT", True)
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_CONTENT_TYPE_NOSNIFF = True
