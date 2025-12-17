const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const { nanoid } = require('nanoid');

const app = express();
const db = new sqlite3.Database('./urls.db');

db.run(`
  CREATE TABLE IF NOT EXISTS urls (
    id TEXT PRIMARY KEY,
    original_url TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

function validateUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

app.get('/create', (req, res) => {
  const originalUrl = req.query.url;
  
  if (!originalUrl) {
    return res.status(400).json({ error: 'URL parameter is required' });
  }
  
  if (!validateUrl(originalUrl)) {
    return res.status(400).json({ error: 'Invalid URL format' });
  }
  
  const id = nanoid(8);
  
  db.run(
    'INSERT INTO urls (id, original_url) VALUES (?, ?)',
    [id, originalUrl],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      const shortUrl = `${req.protocol}://${req.get('host')}/${id}`;
      res.json({ short_url: shortUrl, original_url: originalUrl });
    }
  );
});

app.get('/:id', (req, res) => {
  const id = req.params.id;
  
  if (!id || id.length !== 8) {
    return res.status(400).json({ error: 'Invalid short URL' });
  }
  
  db.get('SELECT original_url FROM urls WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    
    if (!row) {
      return res.status(404).json({ error: 'URL not found' });
    }
    
    res.redirect(302, row.original_url);
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});