"""
Development settings
"""
from .base import *

DEBUG = True

# Allow all hosts in development
ALLOWED_HOSTS = ['*']

# Use SQLite for development (override any DATABASE_URL)
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# Console email backend for development
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'

# Use database sessions instead of cache in development
SESSION_ENGINE = 'django.contrib.sessions.backends.db'

# Disable caching in development (but keep a dummy cache for compatibility)
CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.dummy.DummyCache',
    },
    'sessions': {
        'BACKEND': 'django.core.cache.backends.dummy.DummyCache',
    },
    'api_responses': {
        'BACKEND': 'django.core.cache.backends.dummy.DummyCache',
    },
}

# Show detailed error pages
DEBUG_PROPAGATE_EXCEPTIONS = True

# CORS - Allow all origins in development
CORS_ALLOW_ALL_ORIGINS = True
