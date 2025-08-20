const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Database connection
const { Pool } = require('pg');
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/customer_tracker',
  ssl: {
    rejectUnauthorized: false,
    require: true
  }
});

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      mediaSrc: ["'self'", "data:"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: []
    }
  }
}));

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Database initialization
async function initializeDatabase() {
  try {
    // Create tables if they don't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS requirement_types (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS requirements (
        id SERIAL PRIMARY KEY,
        customer VARCHAR(255) NOT NULL,
        contact VARCHAR(255),
        details TEXT NOT NULL,
        type VARCHAR(255) NOT NULL,
        status VARCHAR(100) DEFAULT 'Pending',
        images TEXT[],
        videos TEXT[],
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS comments (
        id SERIAL PRIMARY KEY,
        requirement_id INTEGER REFERENCES requirements(id) ON DELETE CASCADE,
        text TEXT,
        images TEXT[],
        videos TEXT[],
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insert default requirement types
    await pool.query(`
      INSERT INTO requirement_types (name) VALUES 
      ('Special Order'),
      ('Bulk Purchase'),
      ('Custom Item'),
      ('Rush Delivery'),
      ('Seasonal Request')
      ON CONFLICT (name) DO NOTHING
    `);

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
  }
}

// API Routes

// Get all requirement types
app.get('/api/types', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM requirement_types ORDER BY name');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching types:', error);
    res.status(500).json({ error: 'Failed to fetch types' });
  }
});

// Add new requirement type
app.post('/api/types', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Type name is required' });
    }

    const result = await pool.query(
      'INSERT INTO requirement_types (name) VALUES ($1) RETURNING *',
      [name.trim()]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') { // Unique violation
      res.status(400).json({ error: 'Type name already exists' });
    } else {
      console.error('Error adding type:', error);
      res.status(500).json({ error: 'Failed to add type' });
    }
  }
});

// Get all requirements
app.get('/api/requirements', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.*, 
             COALESCE(
               (SELECT json_agg(
                 json_build_object(
                   'text', c.text,
                   'timestamp', c.timestamp,
                   'images', c.images,
                   'videos', c.videos
                 )
               ) FROM comments c WHERE c.requirement_id = r.id), 
               '[]'::json
             ) as comments
      FROM requirements r 
      ORDER BY r.created_at DESC
    `);
    
    // Parse comments JSON for each requirement
    const requirements = result.rows.map(row => ({
      ...row,
      comments: row.comments || []
    }));
    
    res.json(requirements);
  } catch (error) {
    console.error('Error fetching requirements:', error);
    res.status(500).json({ error: 'Failed to fetch requirements' });
  }
});

// Add new requirement
app.post('/api/requirements', async (req, res) => {
  try {
    const { customer, contact, details, type, status, images, videos, comments } = req.body;
    
    if (!customer || !details || !type) {
      return res.status(400).json({ error: 'Customer name, details, and type are required' });
    }

    const result = await pool.query(`
      INSERT INTO requirements (customer, contact, details, type, status, images, videos)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [customer, contact, details, type, status || 'Pending', images || [], videos || []]);

    const newRequirement = result.rows[0];

    // Add initial comment if provided
    if (comments && comments.length > 0) {
      for (const comment of comments) {
        await pool.query(`
          INSERT INTO comments (requirement_id, text, images, videos)
          VALUES ($1, $2, $3, $4)
        `, [newRequirement.id, comment.text, comment.images || [], comment.videos || []]);
      }
    }

    res.status(201).json(newRequirement);
  } catch (error) {
    console.error('Error adding requirement:', error);
    res.status(500).json({ error: 'Failed to add requirement' });
  }
});

// Update requirement
app.put('/api/requirements/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { customer, contact, details, type } = req.body;
    
    if (!customer || !details || !type) {
      return res.status(400).json({ error: 'Customer name, details, and type are required' });
    }

    const result = await pool.query(`
      UPDATE requirements 
      SET customer = $1, contact = $2, details = $3, type = $4, updated_at = CURRENT_TIMESTAMP
      WHERE id = $5
      RETURNING *
    `, [customer, contact, details, type, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Requirement not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating requirement:', error);
    res.status(500).json({ error: 'Failed to update requirement' });
  }
});

// Update requirement status
app.patch('/api/requirements/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const result = await pool.query(`
      UPDATE requirements 
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `, [status, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Requirement not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating status:', error);
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// Delete requirement
app.delete('/api/requirements/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM requirements WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Requirement not found' });
    }

    res.json({ message: 'Requirement deleted successfully' });
  } catch (error) {
    console.error('Error deleting requirement:', error);
    res.status(500).json({ error: 'Failed to delete requirement' });
  }
});

// Add comment to requirement
app.post('/api/requirements/:id/comments', async (req, res) => {
  try {
    const { id } = req.params;
    const { text, images, videos } = req.body;
    
    // Verify requirement exists
    const requirementCheck = await pool.query('SELECT id FROM requirements WHERE id = $1', [id]);
    if (requirementCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Requirement not found' });
    }

    const result = await pool.query(`
      INSERT INTO comments (requirement_id, text, images, videos)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `, [id, text || '', images || [], videos || []]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ error: 'Failed to add comment' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Serve the main application
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
async function startServer() {
  try {
    await initializeDatabase();
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📱 Frontend available at http://localhost:${PORT}`);
      console.log(`🔌 API available at http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  pool.end();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  pool.end();
  process.exit(0);
});
