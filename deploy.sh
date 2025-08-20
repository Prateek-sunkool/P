#!/bin/bash

# Customer Requirement Tracker - Deployment Script
# This script helps prepare and deploy the application to Render

echo "🚀 Customer Requirement Tracker - Deployment Script"
echo "=================================================="

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "❌ Git repository not found. Please initialize git first:"
    echo "   git init"
    echo "   git add ."
    echo "   git commit -m 'Initial commit'"
    exit 1
fi

# Check if remote origin is set
if ! git remote get-url origin > /dev/null 2>&1; then
    echo "❌ Git remote origin not set. Please add your GitHub repository:"
    echo "   git remote add origin <your-github-repo-url>"
    exit 1
fi

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install dependencies"
        exit 1
    fi
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found. Creating from template..."
    cp env.example .env
    echo "📝 Please edit .env file with your database credentials"
    echo "   Then run this script again"
    exit 1
fi

# Test local build
echo "🔨 Testing local build..."
npm start &
SERVER_PID=$!

# Wait for server to start
sleep 5

# Test health endpoint
if curl -s http://localhost:3000/api/health > /dev/null; then
    echo "✅ Local server test successful"
else
    echo "❌ Local server test failed"
    kill $SERVER_PID 2>/dev/null
    exit 1
fi

# Stop local server
kill $SERVER_PID 2>/dev/null

# Check git status
echo "📋 Checking git status..."
git status --porcelain

if [ -n "$(git status --porcelain)" ]; then
    echo "⚠️  You have uncommitted changes. Please commit them first:"
    echo "   git add ."
    echo "   git commit -m 'Your commit message'"
    exit 1
fi

# Push to GitHub
echo "📤 Pushing to GitHub..."
git push origin main

if [ $? -eq 0 ]; then
    echo "✅ Code pushed to GitHub successfully!"
    echo ""
    echo "🎯 Next Steps for Render Deployment:"
    echo "=================================="
    echo "1. Go to https://dashboard.render.com/"
    echo "2. Click 'New +' → 'PostgreSQL'"
    echo "3. Create database: customer-tracker-db"
    echo "4. Click 'New +' → 'Web Service'"
    echo "5. Connect your GitHub repository"
    echo "6. Configure environment variables:"
    echo "   - DATABASE_URL: <from your PostgreSQL service>"
    echo "   - NODE_ENV: production"
    echo "   - PORT: 10000"
    echo "7. Deploy!"
    echo ""
    echo "🔗 Your app will be available at: https://your-app-name.onrender.com"
else
    echo "❌ Failed to push to GitHub"
    exit 1
fi

echo ""
echo "🎉 Deployment preparation complete!"
