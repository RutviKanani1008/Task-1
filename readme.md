# Secure TODO REST API

A secure RESTful TODO application built using **Node.js, Express,
PostgreSQL, and Prisma**.

This project implements:

- JWT Authentication (Access + Refresh Tokens)
- Secure session management with token rotation
- Protected CRUD operations
- IDOR prevention
- Input validation & security best practices

---

# Tech Stack

- Node.js
- Express.js
- PostgreSQL
- Prisma ORM
- JWT (jsonwebtoken)
- bcrypt
- Zod
- Helmet
- CORS
- Morgan

---

# Features

## Authentication

- User Registration
- User Login
- Password hashing using bcrypt
- Access Token (short-lived)
- Refresh Token (long-lived)
- Refresh token rotation
- Logout (token revocation)
- Protected routes via middleware

## TODO Management (User Scoped)

- Create TODO
- Get all user TODOs
- Get single TODO
- Update TODO
- Delete TODO

Each TODO is strictly scoped to the authenticated user.

---

# Database Schema

## User

- id (Primary Key)
- email (Unique)
- passwordHash
- createdAt
- todos (relation)

## Todo

- id (Primary Key)
- title
- description (optional)
- status (pending/completed)
- createdAt
- updatedAt
- userId (Foreign Key → User)

## RefreshSession

- id
- userId
- tokenHash (SHA256)
- revoked
- expiresAt
- createdAt

---

# Authentication Flow

1️. Register → password hashed and stored securely\
2️. Login → access token + refresh token issued\
3️. Access protected routes using Bearer token\
4️. Refresh token endpoint issues new access token\
5️. Logout revokes refresh session

---

# Security Measures

- Password hashing (bcrypt)
- JWT secrets stored in environment variables
- Refresh token hashing (SHA256)
- IDOR prevention (userId check)
- Input validation (Zod)
- Proper HTTP status codes
- Helmet security headers
- CORS configuration
- No hardcoded secrets

---

# Project Structure

todo-api/ │
├── prisma/
│ └── schema.prisma │
├── src/
│ ├──controllers/
│ ├── middlewares/
│ ├── routes/
│ ├── utils/
│ ├── app.js
│ └── server.js
├── tests/
│ ├── auth.test.js
├── .env
├── package.json
└── README.md

---

# Setup Instructions

## 1️) Install Dependencies

npm install

## 2️) Setup Environment Variables

Create .env file:

PORT=4000\
DATABASE_URL="postgresql://postgres:password@localhost:5432/todo_db"\
JWT_ACCESS_SECRET="your_secret"\
JWT_REFRESH_SECRET="your_secret"\
ACCESS_TOKEN_EXPIRES_IN="15m"\
REFRESH_TOKEN_EXPIRES_IN="7d"\
CORS_ORIGIN="http://localhost:3000"

---

## 3️) Setup Database

CREATE DATABASE todo_db;

npx prisma migrate dev --name init

---

## 4️) Run Server

Development: npm run dev

Production: npm start

Server runs at: http://localhost:4000

---

# API Endpoints

## Auth

POST /auth/register\
POST /auth/login\
POST /auth/refresh\
POST /auth/logout

## Todos (Protected)

POST /todos\
GET /todos\
GET /todos/:id\
PUT /todos/:id\
DELETE /todos/:id

---

# Design Decisions

- Refresh tokens stored hashed to prevent token leakage
- Token rotation improves session security
- Clean separation of concerns
- Prisma ORM for type-safe DB access

---
