# Django Backend - Pharmacy Management System

Django 4.2+ microservice for the pharmacy management system, designed to integrate seamlessly with the Next.js frontend.

## 🏗️ Architecture

This Django backend provides:
- **REST API endpoints** for Next.js integration
- **JWT authentication** compatible with Next.js tokens
- **Read-only access** to Prisma-managed database tables
- **Background job processing** with Celery
- **Real-time capabilities** (future WebSocket support)
- **Health check endpoints** for monitoring

## 📋 Prerequisites

- Python 3.11+
- PostgreSQL 15+
- Redis 7+
- Docker & Docker Compose (optional)

## 🚀 Quick Start

### Option 1: Docker (Recommended)

1. **Copy environment file:**
   ```bash
   cp env.example .env
   ```

2. **Update `.env` with your settings:**
   ```env
   DATABASE_URL=postgresql://user:password@db:5432/pharmacy
   REDIS_URL=redis://redis:6379/0
   JWT_SECRET_KEY=your-shared-jwt-secret-must-match-nextjs
   NEXTJS_API_URL=http://host.docker.internal:3000
   ```

3. **Start all services:**
   ```bash
   docker-compose up -d
   ```

4. **Check health:**
   ```bash
   curl http://localhost:8000/api/health/
   ```

### Option 2: Local Development

1. **Create virtual environment:**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Copy and configure environment:**
   ```bash
   cp env.example .env
   # Edit .env with your settings
   ```

4. **Run migrations (if needed):**
   ```bash
   python manage.py migrate
   ```

5. **Start development server:**
   ```bash
   python manage.py runserver 8000
   ```

6. **Start Celery worker (separate terminal):**
   ```bash
   celery -A config worker --loglevel=info
   ```

## 🔌 Integration with Next.js

### Database Connection

This Django backend connects to the **same PostgreSQL database** as your Next.js app. The models in `apps/core/models.py` are **read-only** mirrors of your Prisma schema.

**Important:** Django does NOT manage these tables (`managed = False`). All schema changes must be done through Prisma in the Next.js app.

### Authentication

The backend validates JWT tokens issued by Next.js:

1. Next.js creates JWT token with shared secret
2. Next.js sends token in `Authorization: Bearer <token>` header
3. Django validates token using the same shared secret
4. Django extracts `user_id` from token payload

**Configuration:**
- Set `JWT_SECRET_KEY` in both Next.js and Django to the **same value**
- Next.js: `JWT_SECRET` in `.env`
- Django: `JWT_SECRET_KEY` in `.env`

### API Endpoints

#### Health Checks
```bash
# Basic health check
GET http://localhost:8000/api/health/

# Detailed health with service status
GET http://localhost:8000/api/health/detailed/

# Kubernetes probes
GET http://localhost:8000/api/health/ready/
GET http://localhost:8000/api/health/live/
```

#### Integration Endpoints
```bash
# Receive events from Next.js
POST http://localhost:8000/api/integration/trigger-event/
Content-Type: application/json
Authorization: Bearer <jwt-token>

{
  "event": "inventory.updated",
  "data": {
    "product_id": "prod_123",
    "stock_level": 50
  }
}

# Generic webhook receiver
POST http://localhost:8000/api/integration/webhook/
Content-Type: application/json
X-Webhook-Signature: <signature>

{
  "type": "sale.created",
  "data": {...}
}
```

### Calling Next.js from Django

Django can send events back to Next.js using the `NextJSClient`:

```python
from apps.integration.nextjs_client import nextjs_client

# Send webhook event
nextjs_client.send_webhook_event(
    event_type='job.completed',
    data={'job_id': '123', 'result': {...}}
)

# Notify job completion
nextjs_client.notify_job_completed(
    job_id='123',
    job_type='email',
    result={'sent': True}
)
```

## 📁 Project Structure

```
backend/
├── manage.py                 # Django management script
├── requirements.txt          # Python dependencies
├── Dockerfile               # Docker configuration
├── docker-compose.yml       # Multi-container setup
├── env.example              # Environment variables template
├── config/                  # Django project configuration
│   ├── __init__.py
│   ├── celery.py           # Celery configuration
│   ├── settings/           # Split settings
│   │   ├── base.py        # Base settings
│   │   ├── development.py # Dev settings
│   │   └── production.py  # Prod settings
│   ├── urls.py            # URL routing
│   ├── wsgi.py            # WSGI entry point
│   └── asgi.py            # ASGI entry point
└── apps/                   # Django applications
    ├── core/              # Shared utilities
    │   ├── models.py     # Read-only Prisma models
    │   ├── middleware.py # JWT authentication
    │   ├── exceptions.py # Custom exceptions
    │   └── utils.py      # Helper functions
    ├── integration/       # Next.js integration
    │   ├── views.py      # API endpoints
    │   ├── urls.py       # URL routing
    │   └── nextjs_client.py # Next.js HTTP client
    └── health/           # Health checks
        ├── views.py      # Health endpoints
        └── urls.py       # URL routing
```

## 🔒 Security

### JWT Token Validation

The `JWTAuthenticationMiddleware` validates all requests except:
- `/admin/` - Django admin
- `/api/health/` - Health checks

**Exempt paths** can be configured in `apps/core/middleware.py`.

### API Key Authentication

For service-to-service calls, use API key authentication:

```bash
curl -H "X-API-Key: your-api-key" http://localhost:8000/api/integration/trigger-event/
```

### Webhook Signature Verification

Webhooks from Next.js should include a signature:

```python
# Next.js side
const signature = crypto
  .createHmac('sha256', WEBHOOK_SECRET)
  .update(JSON.stringify(payload))
  .digest('hex');

// Send with header
headers: {
  'X-Webhook-Signature': signature
}
```

## 🧪 Testing

```bash
# Run tests
python manage.py test

# Test health endpoint
curl http://localhost:8000/api/health/

# Test integration endpoint (requires JWT token)
curl -H "Authorization: Bearer <token>" \
     -H "Content-Type: application/json" \
     -d '{"event":"test","data":{}}' \
     http://localhost:8000/api/integration/trigger-event/
```

## 📊 Monitoring

### Health Checks

```bash
# Basic health
curl http://localhost:8000/api/health/

# Detailed health (checks DB, Redis, Next.js config)
curl http://localhost:8000/api/health/detailed/
```

### Logs

```bash
# Docker logs
docker-compose logs -f django
docker-compose logs -f celery-worker

# Local logs
tail -f logs/django.log
```

### Celery Monitoring

Install Flower for Celery monitoring:

```bash
pip install flower
celery -A config flower
# Access at http://localhost:5555
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DJANGO_SECRET_KEY` | Django secret key | Required |
| `DJANGO_DEBUG` | Debug mode | `True` |
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379/0` |
| `NEXTJS_API_URL` | Next.js base URL | `http://localhost:3000` |
| `NEXTJS_WEBHOOK_URL` | Next.js webhook endpoint | `http://localhost:3000/api/webhooks/django` |
| `JWT_SECRET_KEY` | Shared JWT secret | Required |
| `DJANGO_API_KEY` | API key for service calls | Optional |
| `WEBHOOK_SECRET` | Webhook signature secret | Optional |
| `CORS_ALLOWED_ORIGINS` | Allowed CORS origins | `http://localhost:3000` |

### Database Models

Models in `apps/core/models.py` are **read-only** (`managed = False`). They mirror your Prisma schema.

**To update models:**
1. Update Prisma schema in Next.js
2. Run `npx prisma migrate dev`
3. Use Django's `inspectdb` to regenerate models:
   ```bash
   python manage.py inspectdb > apps/core/models_new.py
   ```
4. Manually update `apps/core/models.py` with changes

## 🚢 Deployment

### Docker Production

1. **Build production image:**
   ```bash
   docker build -t pharmacy-django:latest .
   ```

2. **Run with production settings:**
   ```bash
   docker run -d \
     -p 8000:8000 \
     -e DJANGO_SETTINGS_MODULE=config.settings.production \
     -e DATABASE_URL=postgresql://... \
     --name pharmacy-django \
     pharmacy-django:latest
   ```

### Platform Deployment

**Railway / Render / Heroku:**

1. Set environment variables in platform dashboard
2. Set `DJANGO_SETTINGS_MODULE=config.settings.production`
3. Platform will use `Dockerfile` automatically
4. Ensure PostgreSQL and Redis are provisioned

**Gunicorn command:**
```bash
gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 4
```

## 🤝 Integration Workflow

### 1. Next.js → Django (Event Trigger)

```typescript
// Next.js
import { djangoClient } from '@/lib/django-client'

await djangoClient.broadcastInventoryUpdate({
  product_id: 'prod_123',
  stock_level: 50,
  change: -5
})
```

### 2. Django → Next.js (Webhook)

```python
# Django
from apps.integration.nextjs_client import nextjs_client

nextjs_client.send_webhook_event(
    event_type='job.completed',
    data={'job_id': '123', 'result': {...}}
)
```

### 3. Background Jobs

```python
# Django Celery task
from celery import shared_task
from apps.integration.nextjs_client import nextjs_client

@shared_task
def process_report(report_id):
    # Generate report
    result = generate_pdf_report(report_id)
    
    # Notify Next.js
    nextjs_client.notify_job_completed(
        job_id=report_id,
        job_type='report',
        result={'url': result.url}
    )
```

## 📚 Additional Resources

- [Django Documentation](https://docs.djangoproject.com/en/4.2/)
- [Django REST Framework](https://www.django-rest-framework.org/)
- [Celery Documentation](https://docs.celeryproject.org/)
- [Next.js Integration Guide](../DJANGO_INTEGRATION.md)

## 🐛 Troubleshooting

### Database Connection Issues

```bash
# Test PostgreSQL connection
docker-compose exec db psql -U user -d pharmacy

# Check Django can connect
python manage.py dbshell
```

### Redis Connection Issues

```bash
# Test Redis connection
docker-compose exec redis redis-cli ping

# Should return: PONG
```

### JWT Token Issues

```bash
# Verify JWT_SECRET_KEY matches between Next.js and Django
# Check token payload
python -c "import jwt; print(jwt.decode('YOUR_TOKEN', 'YOUR_SECRET', algorithms=['HS256']))"
```

### CORS Issues

```bash
# Check CORS_ALLOWED_ORIGINS includes Next.js URL
# Verify Next.js is running on expected port
```

## 📄 License

This project is part of the Pharmacy Management System.
