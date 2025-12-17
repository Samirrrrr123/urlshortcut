# URL Shortener Service

## Installation
1. npm install
2. npm start

## API Endpoints

### Create short URL
GET /create?url=https://example.com

Response:
{
  "short_url": "http://localhost:3000/abc123de",
  "original_url": "https://example.com"
}

### Redirect
GET /abc123de
-> Redirects to original URL