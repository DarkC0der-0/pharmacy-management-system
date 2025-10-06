# 🚀 Setup Guide

Complete setup instructions for the Pharmacy Management System.

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- ✅ **Node.js 18+** - [Download](https://nodejs.org/)
- ✅ **npm or yarn** - Comes with Node.js
- ✅ **Git** - [Download](https://git-scm.com/)
- ⚪ **Python 3.10+** - (Optional, for Django backend)
- ⚪ **PostgreSQL** - (Optional, for Django backend)
- ⚪ **Redis** - (Optional, for caching)

---

## 🔧 Quick Setup (5 minutes)

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/pharmacy-management-system.git
cd pharmacy-management-system
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

```bash
# Copy the example file
cp .env.example .env.local

# Edit .env.local with your values
nano .env.local
```

**Minimum required variables:**
```bash
NEXT_PUBLIC_DJANGO_API_URL=http://localhost:8000
DJANGO_API_URL=http://localhost:8000
DJANGO_API_KEY=your-api-key-here
NEXTAUTH_SECRET=your-secret-here
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_DJANGO_WS_URL=ws://localhost:8001
```

### 4. Generate Prisma Client

```bash
npx prisma generate
```

### 5. Start Development Server

```bash
npm run dev
```

🎉 **Done!** Open [http://localhost:3000](http://localhost:3000)

---

## 🔐 Generate Secrets

### NEXTAUTH_SECRET

```bash
openssl rand -base64 32
```

### DJANGO_API_KEY

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

## 📦 Full Setup (with all features)

### 1. AWS S3 Setup (File Storage)

1. Create AWS account
2. Create S3 bucket
3. Get access keys
4. Add to `.env.local`:

```bash
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_S3_BUCKET=your-bucket-name
AWS_REGION=us-east-1
```

### 2. Stripe Setup (Payments)

1. Create Stripe account
2. Get API keys from dashboard
3. Add to `.env.local`:

```bash
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### 3. SendGrid Setup (Email)

1. Create SendGrid account
2. Get API key
3. Add to `.env.local`:

```bash
SENDGRID_API_KEY=SG....
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
```

### 4. Twilio Setup (SMS)

1. Create Twilio account
2. Get credentials
3. Add to `.env.local`:

```bash
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=+1234567890
```

### 5. Redis Setup (Caching)

**Option 1: Local Redis**
```bash
# macOS
brew install redis
brew services start redis

# Ubuntu
sudo apt-get install redis-server
sudo systemctl start redis
```

**Option 2: Redis Cloud**
1. Create account at [Redis Cloud](https://redis.com/try-free/)
2. Get connection URL
3. Add to `.env.local`:

```bash
REDIS_URL=redis://username:password@host:port
```

---

## 🗄️ Database Setup

### SQLite (Default - No setup needed)

The project uses SQLite by default for frontend features. No configuration needed!

### PostgreSQL (For Django backend)

1. **Install PostgreSQL**
   ```bash
   # macOS
   brew install postgresql
   brew services start postgresql

   # Ubuntu
   sudo apt-get install postgresql
   sudo systemctl start postgresql
   ```

2. **Create Database**
   ```bash
   createdb pharmacy_db
   ```

3. **Update Django settings**
   ```python
   # backend/settings.py
   DATABASES = {
       'default': {
           'ENGINE': 'django.db.backends.postgresql',
           'NAME': 'pharmacy_db',
           'USER': 'your_username',
           'PASSWORD': 'your_password',
           'HOST': 'localhost',
           'PORT': '5432',
       }
   }
   ```

---

## 🐍 Django Backend Setup (Optional)

### 1. Install Python Dependencies

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Run Migrations

```bash
python manage.py migrate
```

### 3. Create Superuser

```bash
python manage.py createsuperuser
```

### 4. Start Django Server

```bash
python manage.py runserver
```

---

## ✅ Verification

### 1. Check Environment Variables

```bash
npm run verify:env
```

### 2. Test Django Integration

```bash
npm run verify:integration
```

### 3. Run All Checks

```bash
npm run verify:all
```

---

## 🎨 Development Tools

### VS Code Extensions (Recommended)

- ESLint
- Prettier
- Tailwind CSS IntelliSense
- Prisma
- GitLens
- Error Lens

### VS Code Settings

Create `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "tailwindCSS.experimental.classRegex": [
    ["cva\\(([^)]*)\\)", "[\"'`]([^\"'`]*).*?[\"'`]"],
    ["cn\\(([^)]*)\\)", "(?:'|\"|`)([^']*)(?:'|\"|`)"]
  ]
}
```

---

## 🔧 Troubleshooting

### Port Already in Use

```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill

# Or use different port
PORT=3001 npm run dev
```

### Prisma Client Not Generated

```bash
npx prisma generate
```

### WebSocket Connection Failed

1. Check WebSocket server is running
2. Verify `NEXT_PUBLIC_DJANGO_WS_URL` in `.env.local`
3. Check firewall settings

### Module Not Found

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

## 📚 Next Steps

1. ✅ **Read the [README](README.md)** - Project overview
2. ✅ **Check [CONTRIBUTING](CONTRIBUTING.md)** - Contribution guidelines
3. ✅ **Review [DEPLOYMENT_GUIDE](DEPLOYMENT_GUIDE.md)** - Production deployment
4. ✅ **Explore [WEBSOCKET_SETUP](WEBSOCKET_SETUP.md)** - Real-time features

---

## 🆘 Getting Help

- 📖 Check [documentation](README.md)
- 🐛 [Report bugs](https://github.com/YOUR_USERNAME/pharmacy-management-system/issues)
- 💬 [Ask questions](https://github.com/YOUR_USERNAME/pharmacy-management-system/discussions)
- 📧 Contact: support@yourdomain.com

---

## ✨ You're All Set!

Your development environment is ready. Happy coding! 🚀

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see your app!
