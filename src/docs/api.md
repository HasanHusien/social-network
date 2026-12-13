# 📡 API Reference

Complete reference for the Social Network REST API.

## Table of Contents

- [Overview](#overview)
- [Authentication](#authentication)
- [Response Format](#response-format)
- [Auth](#-auth)
- [Users](#-users)
- [Posts](#-posts)
- [Comments](#-comments)
- [Likes](#-likes)
- [Follows](#-follows)
- [Notifications](#-notifications)
- [Status Codes](#status-codes)

---

## Overview

| Item         | Value                                   |
| ------------ | --------------------------------------- |
| Base URL     | `http://localhost:3000/network`         |
| Format       | JSON (`Content-Type: application/json`) |
| Auth         | JWT (Bearer token)                      |
| Rate limited | `/authentication/*` routes              |

**Resource map**

| Prefix                       | Resource      |
| ---------------------------- | ------------- |
| `/network/authentication`    | Auth          |
| `/network/users`             | Users         |
| `/network/posts`             | Posts         |
| `/network/comments`          | Comments      |
| `/network/follows`           | Follows       |
| `/network/notifications`     | Notifications |

---

## Authentication

Routes marked 🔒 require a valid JWT. Send it in the `Authorization` header:

```http
Authorization: Bearer <your_token>
```

Routes marked 👑 additionally require the `admin` role.

| Icon | Meaning                  |
| ---- | ------------------------ |
| 🌐   | Public                   |
| 🔒   | Authenticated users only |
| 👑   | Admin only               |

---

## Response Format

> The shapes below are examples. Adjust them to match your controllers.

**Success**

```json
{
  "status": "success",
  "data": {}
}
```

**Error**

```json
{
  "status": "fail",
  "message": "Human readable error message"
}
```

---

## 🔑 Auth

Base path: `/network/authentication`

| Method  | Endpoint                | Access | Description                     |
| ------- | ----------------------- | ------ | ------------------------------- |
| `POST`  | `/register`             | 🌐     | Create a new account            |
| `POST`  | `/login`                | 🌐     | Log in and receive a token      |
| `PATCH` | `/logout`               | 🌐     | Log out                         |
| `PATCH` | `/updatePassword`       | 🔒     | Change the current password     |
| `POST`  | `/forgetPassword`       | 🔒     | Request a password reset token  |
| `PATCH` | `/resetPassword/:token` | 🔒     | Reset password using a token    |

### Register

`POST /network/authentication/register`

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123",
  "passwordConfirm": "Password123"
}
```

### Login

`POST /network/authentication/login`

```json
{
  "email": "john@example.com",
  "password": "Password123"
}
```

**Response**

```json
{
  "status": "success",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": { "user": { "_id": "64f...", "name": "John Doe" } }
}
```

### Update Password

`PATCH /network/authentication/updatePassword`

```json
{
  "currentPassword": "Password123",
  "newPassword": "NewPassword456",
  "newPasswordConfirm": "NewPassword456"
}
```

### Forget / Reset Password

`POST /network/authentication/forgetPassword`

```json
{ "email": "john@example.com" }
```

`PATCH /network/authentication/resetPassword/:token`

```json
{
  "password": "NewPassword456",
  "passwordConfirm": "NewPassword456"
}
```

---

## 👤 Users

Base path: `/network/users` — all routes require authentication.

| Method   | Endpoint     | Access | Description                         |
| -------- | ------------ | ------ | ----------------------------------- |
| `GET`    | `/me`        | 🔒     | Get the current user's profile      |
| `PATCH`  | `/updateMe`  | 🔒     | Update profile (supports photo)     |
| `DELETE` | `/deleteMe`  | 🔒     | Deactivate the current account      |
| `GET`    | `/`          | 👑     | List all users                      |
| `POST`   | `/`          | 👑     | Create a user                       |
| `GET`    | `/:id`       | 👑     | Get a user by ID                    |
| `PATCH`  | `/:id`       | 👑     | Update a user                       |
| `DELETE` | `/:id`       | 👑     | Delete a user                       |

### Update Me

`PATCH /network/users/updateMe` — `multipart/form-data`

| Field   | Type   | Description                         |
| ------- | ------ | ----------------------------------- |
| `name`  | string | New display name                    |
| `photo` | file   | Profile image (resized server-side) |

---

## 📝 Posts

Base path: `/network/posts` — all routes require authentication.

| Method   | Endpoint        | Description                      |
| -------- | --------------- | -------------------------------- |
| `GET`    | `/`             | Get all posts                    |
| `POST`   | `/new`          | Create a post                    |
| `GET`    | `/:id`          | Get a single post                |
| `PATCH`  | `/:id`          | Update a post                    |
| `DELETE` | `/:id`          | Delete a post                    |
| `PATCH`  | `/:id/like`     | Toggle like on a post            |
| `GET`    | `/:id/likes`    | Get users who liked a post       |
| `GET`    | `/:postId/comment` | Get comments of a post        |
| `POST`   | `/:postId/comment` | Add a comment to a post       |

### Create Post

`POST /network/posts/new`

```json
{
  "content": "Hello world! This is my first post."
}
```

### Add Comment

`POST /network/posts/:postId/comment`

```json
{
  "content": "Great post!"
}
```

---

## 💬 Comments

Base path: `/network/comments` — all routes require authentication.

| Method   | Endpoint      | Description                     |
| -------- | ------------- | ------------------------------- |
| `PATCH`  | `/:id`        | Update a comment                |
| `DELETE` | `/:id`        | Delete a comment                |
| `PATCH`  | `/:id/like`   | Toggle like on a comment        |
| `GET`    | `/:id/likes`  | Get users who liked a comment   |

> To **create** or **list** comments, use the nested routes under [Posts](#-posts).

### Update Comment

`PATCH /network/comments/:id`

```json
{ "content": "Edited comment" }
```

---

## ❤️ Likes

Likes are exposed through posts and comments:

| Target  | Toggle                  | List                    |
| ------- | ----------------------- | ----------------------- |
| Post    | `PATCH /posts/:id/like` | `GET /posts/:id/likes`  |
| Comment | `PATCH /comments/:id/like` | `GET /comments/:id/likes` |

Calling the toggle endpoint once **likes**, calling it again **unlikes**.

---

## 🤝 Follows

Base path: `/network/follows` — all routes require authentication.

| Method   | Endpoint             | Description                                  |
| -------- | -------------------- | -------------------------------------------- |
| `POST`   | `/:userId`           | Follow a user (or send a follow request)     |
| `DELETE` | `/:userId`           | Unfollow a user                              |
| `GET`    | `/:userId/followers` | List a user's followers                      |
| `GET`    | `/:userId/following` | List who a user follows                      |
| `GET`    | `/:userId/status`    | Follow status between you and that user      |
| `GET`    | `/requests`          | List your pending follow requests            |
| `PUT`    | `/:userId/accept`    | Accept a follow request from `:userId`       |
| `PUT`    | `/:userId/reject`    | Reject a follow request from `:userId`       |

---

## 🔔 Notifications

Base path: `/network/notifications` — all routes require authentication.

| Method   | Endpoint      | Description                         |
| -------- | ------------- | ----------------------------------- |
| `GET`    | `/`           | Get your notifications              |
| `GET`    | `/stats`      | Notification counts (e.g. unread)   |
| `PUT`    | `/:id/read`   | Mark one notification as read       |
| `PUT`    | `/read-all`   | Mark all notifications as read      |
| `DELETE` | `/:id`        | Delete a notification               |

---

## Status Codes

| Code  | Meaning                                   |
| ----- | ----------------------------------------- |
| `200` | OK                                        |
| `201` | Created                                   |
| `204` | No content (successful delete)            |
| `400` | Bad request / validation error            |
| `401` | Unauthorized (missing or invalid token)   |
| `403` | Forbidden (insufficient role)             |
| `404` | Resource not found                        |
| `429` | Too many requests (auth rate limit)       |
| `500` | Internal server error                     |