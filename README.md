<div align="center">

# Social Network API

A production-style REST API for a social media platform: posts, comments, likes, follows, and notifications, secured with JWT.

![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue)

[API Reference](./API.md) · [Report a Bug](../../issues) · [Request a Feature](../../issues)

</div>

---

## Features

- **Authentication**: register, login, logout, update / forget / reset password
- **Users**: profile management, photo upload with server-side resizing, soft delete
- **Roles**: admin-only user management
- **Posts**: full CRUD
- **Comments**: nested under posts, editable and deletable
- **Likes**: toggle likes on posts and comments, list who liked
- **Follows**: follow / unfollow, followers & following lists, follow requests (accept / reject)
- **Notifications**: list, stats, mark as read, mark all as read, delete
- **Validation**: request validation middleware on sensitive routes
- **Rate limiting**: protects the authentication endpoints

## Tech Stack

| Layer          | Technology                |
| -------------- | ------------------------- |
| Runtime        | Node.js                   |
| Framework      | Express                   |
| Language       | TypeScript                |
| Database       | MongoDB + Mongoose        |
| Authentication | JSON Web Tokens (JWT)     |
| Uploads        | Multer + image processing |

## Project Structure

```text
src/
├── middlewares/
│   ├── protect.ts          # JWT auth + role restriction
│   └── validate.ts         # request validation
├── validators/             # validation schemas
├── modules/
│   ├── auth/
│   ├── users/
│   ├── posts/
│   ├── comments/
│   ├── likes/
│   ├── follows/
│   └── notifications/
├── app.ts                  # express app & route mounting
└── server.ts               # entry point
```

> Adjust the tree to match your actual folders.

## Getting Started

### Prerequisites

- Node.js 20+
- MongoDB (local or [Atlas](https://www.mongodb.com/atlas))

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>

# 2. Install dependencies
npm install

# 3. Create your environment file
cp .env.example .env

# 4. Start the dev server
npm run dev
```

### Environment Variables

Create a `.env` file in the project root:

```env
NODE_ENV=development
PORT=3000

DATABASE_URL=mongodb://localhost:27017/social-network

JWT_SECRET=change-me-to-a-long-random-string
JWT_EXPIRES_IN=7d

# Used for password reset emails
EMAIL_HOST=
EMAIL_PORT=
EMAIL_USER=
EMAIL_PASS=
```

> Rename the variables to match the ones your code reads.

### Scripts

| Command         | Description                       |
| --------------- | --------------------------------- |
| `npm run dev`   | Start in development mode         |
| `npm run build` | Compile TypeScript                |
| `npm start`     | Run the compiled production build |

## API at a Glance

Base URL: `http://localhost:3000/network`

| Resource      | Prefix            | Highlights                              |
| ------------- | ----------------- | --------------------------------------- |
| Auth          | `/authentication` | register, login, password flows         |
| Users         | `/users`          | `/me`, `/updateMe`, admin CRUD          |
| Posts         | `/posts`          | CRUD, likes, nested comments            |
| Comments      | `/comments`       | update, delete, likes                   |
| Follows       | `/follows`        | follow, requests, followers / following |
| Notifications | `/notifications`  | list, read, read-all, stats             |

Quick example:

```bash
# Login
curl -X POST http://localhost:3000/network/authentication/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"Password123"}'

# Create a post
curl -X POST http://localhost:3000/network/posts/new \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"content":"Hello world!"}'
```

Full documentation: **[API.md](./API.md)**

## Roadmap

- [ ] Pagination, filtering, and sorting on feeds
- [ ] Real-time notifications (Socket.IO)
- [ ] Swagger / OpenAPI docs
- [ ] Automated tests (Jest + Supertest)
- [ ] Docker setup
- [ ] CI pipeline

## Contributing

1. Fork the project
2. Create your branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m "feat: add amazing feature"`
4. Push: `git push origin feature/amazing-feature`
5. Open a Pull Request

## License

Distributed under the MIT License.

## Author

**Hassan Hussien**

[![GitHub](https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white)](https://github.com/HasanHusien)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?logo=linkedin&logoColor=white)](https://linkedin.com/in/hassan-hussien-706864311/)

<div align="center">

⭐ If you found this project useful, give it a star!

</div>
