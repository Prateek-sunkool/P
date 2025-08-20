# Customer Requirement Tracker

A full-stack web application for tracking customer requirements in retail stores. Built with Node.js, Express, PostgreSQL, and a modern responsive frontend.

## Features

- 📝 **Requirement Management**: Add, edit, and track customer requirements
- 🏷️ **Status Tracking**: Monitor requirements through various stages (Pending, In Progress, Ordered, etc.)
- 💬 **Comments System**: Add comments with media attachments to requirements
- 📱 **Responsive Design**: Works seamlessly on desktop and mobile devices
- 🎨 **Modern UI**: Built with Tailwind CSS for a clean, professional look
- 🔍 **Filtering**: Filter requirements by status for better organization
- 📊 **Dashboard**: Visual overview of requirement counts by status
- 🖼️ **Media Support**: Upload and view images and videos for requirements

## Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **pg** - PostgreSQL client for Node.js

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Styling with Tailwind CSS
- **JavaScript (ES6+)** - Modern JavaScript features
- **Tailwind CSS** - Utility-first CSS framework

### Security & Performance
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing
- **Rate Limiting** - API protection
- **Input Validation** - Data sanitization

## Project Structure

```
customer-requirement-tracker/
├── public/                 # Frontend files
│   └── index.html         # Main application
├── server.js              # Express server
├── package.json           # Dependencies and scripts
├── env.example            # Environment variables template
└── README.md              # This file
```

## Local Development

### Prerequisites

- Node.js 18+ 
- PostgreSQL 12+
- npm or yarn

### Setup

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd customer-requirement-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up PostgreSQL database**
   ```bash
   # Create database
   createdb customer_tracker
   
   # Or connect to existing database
   psql -d customer_tracker
   ```

4. **Configure environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your database credentials
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - API: http://localhost:3000/api
   - Health Check: http://localhost:3000/api/health

## Database Schema

### Tables

#### `requirement_types`
- `id` (SERIAL PRIMARY KEY)
- `name` (VARCHAR(255) UNIQUE)
- `created_at` (TIMESTAMP)

#### `requirements`
- `id` (SERIAL PRIMARY KEY)
- `customer` (VARCHAR(255))
- `contact` (VARCHAR(255))
- `details` (TEXT)
- `type` (VARCHAR(255))
- `status` (VARCHAR(100))
- `images` (TEXT[])
- `videos` (TEXT[])
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

#### `comments`
- `id` (SERIAL PRIMARY KEY)
- `requirement_id` (INTEGER REFERENCES requirements)
- `text` (TEXT)
- `images` (TEXT[])
- `videos` (TEXT[])
- `timestamp` (TIMESTAMP)

## API Endpoints

### Requirements
- `GET /api/requirements` - Get all requirements
- `POST /api/requirements` - Create new requirement
- `PUT /api/requirements/:id` - Update requirement
- `PATCH /api/requirements/:id/status` - Update status
- `DELETE /api/requirements/:id` - Delete requirement

### Types
- `GET /api/types` - Get all requirement types
- `POST /api/types` - Create new type

### Comments
- `POST /api/requirements/:id/comments` - Add comment to requirement

### Health
- `GET /api/health` - Health check endpoint

## Deployment to Render

### Step 1: Prepare Your Repository

1. **Push your code to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit: Full-stack customer requirement tracker"
   git push origin main
   ```

2. **Ensure your repository is public or you have Render access**

### Step 2: Create PostgreSQL Database on Render

1. **Go to [Render Dashboard](https://dashboard.render.com/)**
2. **Click "New +" → "PostgreSQL"**
3. **Configure your database:**
   - **Name**: `customer-tracker-db` (or your preferred name)
   - **Database**: `customer_tracker`
   - **User**: Auto-generated
   - **Region**: Choose closest to your users
   - **PostgreSQL Version**: Latest stable
4. **Click "Create Database"**
5. **Copy the connection string** (you'll need this for the web service)

### Step 3: Deploy Web Service

1. **In Render Dashboard, click "New +" → "Web Service"**
2. **Connect your GitHub repository**
3. **Configure the service:**
   - **Name**: `customer-tracker-app` (or your preferred name)
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Choose appropriate plan (Free tier works for testing)

### Step 4: Configure Environment Variables

1. **In your web service settings, go to "Environment"**
2. **Add these environment variables:**
   ```
   DATABASE_URL=<your-postgresql-connection-string>
   NODE_ENV=production
   PORT=10000
   ```

### Step 5: Deploy

1. **Click "Create Web Service"**
2. **Wait for the build to complete**
3. **Your app will be available at**: `https://your-app-name.onrender.com`

### Step 6: Verify Deployment

1. **Check the health endpoint**: `https://your-app-name.onrender.com/api/health`
2. **Test the main application**: `https://your-app-name.onrender.com`
3. **Verify database connection** by adding a test requirement

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Yes | - |
| `PORT` | Server port | No | 3000 |
| `NODE_ENV` | Environment mode | No | development |
| `JWT_SECRET` | JWT signing secret | No | random string |

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Verify `DATABASE_URL` is correct
   - Check if PostgreSQL service is running
   - Ensure database exists

2. **Build Failed**
   - Check Node.js version (requires 18+)
   - Verify all dependencies in `package.json`
   - Check build logs in Render dashboard

3. **App Not Starting**
   - Verify start command in Render settings
   - Check environment variables
   - Review application logs

### Render-Specific

1. **Free Tier Limitations**
   - Services sleep after 15 minutes of inactivity
   - Cold start may take 30-60 seconds
   - Limited bandwidth and build minutes

2. **Database Connection**
   - Use SSL connection string from Render
   - Database may take a few minutes to provision

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- Create an issue in the GitHub repository
- Check the troubleshooting section above
- Review Render documentation for deployment issues

---

**Happy Tracking! 🛍️✨**
