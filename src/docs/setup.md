# Setup Guide

How to run **social-backend** on your machine.

## Requirements

- **Node.js** 18 or newer
- **npm** 9 or newer
- **MongoDB**: a local instance or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- **Postman** (optional) for testing the API

## Installation

```bash
git clone https://github.com/HasanHusien/social-backend.git
cd social-backend
npm install
```

## Environment Variables

Create a `.env` file in the project root. You can copy the template:

```bash
cp .env.example .env
```

### `.env.example`

```env
# Server
NODE_ENV=development
PORT=3000

# Database
MONGODB_URI=mongodb://127.0.0.1:27017/social-backend

# JWT
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=7d
```

| Variable         | Required | Description                                 |
| ---------------- | -------- | ------------------------------------------- |
| `NODE_ENV`       | No       | `development` or `production`               |
| `PORT`           | No       | Port the server listens on (default `3000`) |
| `MONGODB_URI`    | Yes      | MongoDB connection string                   |
| `JWT_SECRET`     | Yes      | Secret used to sign tokens                  |
| `JWT_EXPIRES_IN` | No       | Token lifetime, for example `7d`            |

> Never commit your real `.env` file. Make sure `.env` is listed in `.gitignore`.

Generate a strong secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Running the Project

```bash
# Development (auto-reload)
npm run dev

# Production
npm run build
npm start
```

Check that the server is alive by opening `http://localhost:3000` or calling a public route from Postman.

## Folder to Know

- Uploaded images are processed in memory with Multer and resized with Sharp before being stored.
- Static files are served from `public/`.

## Troubleshooting

| Problem                                   | Fix                                                           |
| ----------------------------------------- | ------------------------------------------------------------- |
| `MongoServerSelectionError`               | MongoDB is not running, or `MONGODB_URI` is wrong             |
| `JsonWebTokenError: invalid signature`    | `JWT_SECRET` changed after the token was issued; log in again |
| `Not an image! Please upload only images` | The `photo` field must contain an image file                  |
| Port already in use                       | Change `PORT` in `.env`                                       |
