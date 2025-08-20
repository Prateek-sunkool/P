# 🚀 Quick Start Guide

## Get Running in 5 Minutes

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Database
- Install PostgreSQL locally, or
- Use a cloud service like Render, Railway, or Supabase

### 3. Configure Environment
```bash
cp env.example .env
# Edit .env with your database URL
```

### 4. Start Development Server
```bash
npm run dev
```

### 5. Open Application
Visit: http://localhost:3000

---

## 🚀 Deploy to Render (Recommended)

### Option A: Use Deployment Script (Easiest)
```bash
./deploy.sh
```

### Option B: Manual Deployment

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Create PostgreSQL Database on Render**
   - Go to [Render Dashboard](https://dashboard.render.com/)
   - New + → PostgreSQL
   - Name: `customer-tracker-db`
   - Copy connection string

3. **Deploy Web Service**
   - New + → Web Service
   - Connect GitHub repo
   - Build: `npm install`
   - Start: `npm start`
   - Add environment variable: `DATABASE_URL`

4. **Your app is live!** 🎉

---

## 🔧 Troubleshooting

### Common Issues

**Database Connection Failed**
- Check `DATABASE_URL` in environment variables
- Ensure PostgreSQL is running
- Verify database exists

**App Won't Start**
- Check Node.js version (18+ required)
- Verify all dependencies installed
- Check server logs

**Build Failed on Render**
- Ensure `package.json` has correct scripts
- Check Node.js version compatibility
- Verify all dependencies listed

---

## 📱 Test Your App

1. **Health Check**: `/api/health`
2. **Add a requirement** using the form
3. **Test filtering** by status
4. **Add comments** with media
5. **Update status** of requirements

---

## 🎯 Next Steps

- [ ] Customize requirement types
- [ ] Add user authentication
- [ ] Implement email notifications
- [ ] Add reporting features
- [ ] Set up monitoring

---

**Need Help?** Check the full [README.md](README.md) or create an issue in your repository.
