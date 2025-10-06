#!/bin/bash

# Setup Environment Variables for Django Integration
# This script helps you configure the Next.js environment for Django backend

set -e

echo "🔧 Django Integration Environment Setup"
echo "========================================"
echo ""

# Check if .env.local exists
if [ -f .env.local ]; then
    echo "⚠️  .env.local already exists"
    read -p "Do you want to append Django variables? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Exiting..."
        exit 0
    fi
else
    echo "📝 Creating .env.local file..."
    touch .env.local
fi

echo ""
echo "📋 Required Environment Variables:"
echo ""

# Django API URL
read -p "Django API URL (default: http://localhost:8000): " DJANGO_API_URL
DJANGO_API_URL=${DJANGO_API_URL:-http://localhost:8000}

# Django WebSocket URL
read -p "Django WebSocket URL (default: ws://localhost:8000): " DJANGO_WS_URL
DJANGO_WS_URL=${DJANGO_WS_URL:-ws://localhost:8000}

# JWT Secret
read -p "Shared JWT Secret (press Enter to generate): " JWT_SECRET
if [ -z "$JWT_SECRET" ]; then
    JWT_SECRET=$(openssl rand -hex 32)
    echo "✅ Generated JWT Secret: $JWT_SECRET"
fi

# API Key (optional)
read -p "Django API Key (optional, press Enter to skip): " API_KEY

# Webhook Secret (optional)
read -p "Webhook Secret (press Enter to generate): " WEBHOOK_SECRET
if [ -z "$WEBHOOK_SECRET" ]; then
    WEBHOOK_SECRET=$(openssl rand -hex 32)
    echo "✅ Generated Webhook Secret: $WEBHOOK_SECRET"
fi

echo ""
echo "📝 Writing to .env.local..."
echo ""

# Append to .env.local
cat >> .env.local << EOF

# ============================================
# DJANGO BACKEND CONFIGURATION
# Added by setup-env.sh on $(date)
# ============================================

# Django API URL (REST endpoints)
NEXT_PUBLIC_DJANGO_API_URL=$DJANGO_API_URL

# Django WebSocket URL
NEXT_PUBLIC_DJANGO_WS_URL=$DJANGO_WS_URL

# Shared JWT Secret (must match Django)
JWT_SECRET_KEY=$JWT_SECRET

# Webhook Secret (for Django -> Next.js webhooks)
DJANGO_WEBHOOK_SECRET=$WEBHOOK_SECRET

EOF

if [ ! -z "$API_KEY" ]; then
    echo "# Django API Key" >> .env.local
    echo "DJANGO_API_KEY=$API_KEY" >> .env.local
    echo "" >> .env.local
fi

echo "✅ Environment variables added to .env.local"
echo ""
echo "📋 Summary:"
echo "  - Django API URL: $DJANGO_API_URL"
echo "  - Django WS URL: $DJANGO_WS_URL"
echo "  - JWT Secret: $JWT_SECRET"
echo "  - Webhook Secret: $WEBHOOK_SECRET"
if [ ! -z "$API_KEY" ]; then
    echo "  - API Key: $API_KEY"
fi

echo ""
echo "🚀 Next Steps:"
echo "  1. Copy JWT Secret to Django backend/.env:"
echo "     JWT_SECRET_KEY=$JWT_SECRET"
echo ""
echo "  2. Copy Webhook Secret to Django backend/.env:"
echo "     DJANGO_WEBHOOK_SECRET=$WEBHOOK_SECRET"
echo ""
echo "  3. Restart Next.js dev server:"
echo "     npm run dev"
echo ""
echo "  4. Test connection:"
echo "     curl http://localhost:3000/api/health"
echo ""
echo "✨ Setup complete!"
