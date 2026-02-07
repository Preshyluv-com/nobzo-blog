# Nobzo Blog API (Backend Technical Assessment)

A Blog REST API built with Node.js, Express, MongoDB, and Mongoose.
Includes JWT authentication, post management, filtering, pagination, and soft delete.

## Tech Stack
1) Node.js + Express
2) MongoDB + Mongoose
3) JWT (jsonwebtoken)
4) Validation (zod)

## Setup (Local)
1) Install dependencies
   npm install

2) Create environment file
   Copy .env.example to .env and fill values

3) Start MongoDB
   Ensure MongoDB service is running on Windows
   Default connection: mongodb://localhost:27017

4) Run the server
   npm run dev

Server will run on:
http://localhost:4000

## Environment Variables
PORT
MONGODB_URI
JWT_SECRET
JWT_EXPIRES_IN

## API Endpoints

### Auth
1) POST /api/auth/register
Body:
{
  "name": "Precious",
  "email": "isaacprecious@gmail.com",
  "password": "password123"
}

2) POST /api/auth/login
Body:
{
  "email": "isaacprecious@gmail.com",
  "password": "password123"
}

Response includes:
data.token (JWT)

### Posts
1) POST /api/posts (Auth required)
Header:
Authorization: Bearer <token>
Body:
{
  "title": "My First Post",
  "content": "Hello world",
  "status": "draft",
  "tags": ["tech", "node"]
}

2) GET /api/posts (Public)
Returns only published posts
Supports query params:
page, limit, search, tag, author, status

Status behavior:
If no token: always published only
If token and status=draft: only your drafts
If token and status=published: published posts

3) GET /api/posts/:slug (Public)
Returns only published post by slug

4) PUT /api/posts/:id (Auth required, author only)
Header:
Authorization: Bearer <token>
Body (any of):
{
  "title": "Updated Title",
  "content": "Updated content",
  "status": "published",
  "tags": ["new", "tags"]
}

5) DELETE /api/posts/:id (Auth required, author only)
Soft delete (sets deletedAt)
Returns 204

## Features Implemented
1) User registration and login with hashed passwords
2) JWT authentication
3) Post creation, update, and soft delete
4) Unique slug generation from title
5) Public access limited to published posts only
6) Author-only update/delete enforcement
7) Filtering and pagination:
   search (title/content), tag, author, status, page, limit
8) Centralized error handling and Zod validation

## Example curl (PowerShell)

### Register
curl -X POST http://localhost:4000/api/auth/register `
  -H "Content-Type: application/json" `
  -d "{\"name\":\"Precious\",\"email\":\"precious@test.com\",\"password\":\"password123\"}"

### Login
curl -X POST http://localhost:4000/api/auth/login `
  -H "Content-Type: application/json" `
  -d "{\"email\":\"precious@test.com\",\"password\":\"password123\"}"

### Create Post
curl -X POST http://localhost:4000/api/posts `
  -H "Content-Type: application/json" `
  -H "Authorization: Bearer YOUR_TOKEN" `
  -d "{\"title\":\"My First Post\",\"content\":\"Hello world\",\"status\":\"draft\",\"tags\":[\"tech\",\"node\"]}"

### List Published (Public)
curl "http://localhost:4000/api/posts?page=1&limit=10"

### List My Drafts (Auth)
curl "http://localhost:4000/api/posts?status=draft" `
  -H "Authorization: Bearer YOUR_TOKEN"

### Publish Post
curl -X PUT http://localhost:4000/api/posts/POST_ID `
  -H "Content-Type: application/json" `
  -H "Authorization: Bearer YOUR_TOKEN" `
  -d "{\"status\":\"published\"}"

### Get By Slug (Public)
curl "http://localhost:4000/api/posts/POST_SLUG"

### Soft Delete
curl -X DELETE http://localhost:4000/api/posts/POST_ID `
  -H "Authorization: Bearer YOUR_TOKEN"

