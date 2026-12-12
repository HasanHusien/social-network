# API Reference

**Base URL:** `http://localhost:3000/network`

> Paths below follow the project's route comments (for example `PATCH /network/users/updateMe`). If a path differs in your code, update it here.

## Conventions

### Authentication

Protected routes need a JWT in the header:

```
Authorization: Bearer <token>
```

### Success response

```json
{
  "status": "success",
  "data": {}
}
```

### Error response

```json
{
  "status": "fail",
  "message": "Human readable error message"
}
```

### Common status codes

| Code | Meaning                                |
| ---- | -------------------------------------- |
| 200  | OK                                     |
| 201  | Created                                |
| 204  | No content (deleted)                   |
| 400  | Bad request / validation error         |
| 401  | Missing or invalid token               |
| 403  | Not allowed to perform this action     |
| 404  | Resource not found                     |
| 409  | Conflict (for example duplicate email) |
| 500  | Server error                           |

### Pagination (list endpoints)

| Query param | Example            | Description            |
| ----------- | ------------------ | ---------------------- |
| `page`      | `?page=2`          | Page number            |
| `limit`     | `?limit=20`        | Items per page         |
| `sort`      | `?sort=-createdAt` | Sort field, `-` = desc |

---

## Authentication

Base path: `/network/authentication`

Routes that return a token (`register`, `login`, `updatePassword`, `resetPassword`) respond with the same shape:

```json
{
  "status": "success",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "data": {
    "user": {
      "_id": "665f1c2e8a1b2c3d4e5f6a7b",
      "name": "user",
      "email": "user@example.com"
    }
  }
}
```

### POST /network/authentication/register

Create a new account.

- **Access:** Public
- **Body (JSON):**

```json
{
  "name": "Hasusersan",
  "email": "user@example.com",
  "password": "StrongPass123",
  "passwordConfirm": "StrongPass123"
}
```

- **Success:** `201` with a token
- **Errors:** `400` validation error or passwords do not match, `409` email already exists

### POST /network/authentication/login

Log in and receive a token.

- **Access:** Public
- **Body (JSON):**

```json
{
  "email": "user@example.com",
  "password": "StrongPass123"
}
```

- **Success:** `200` with a token
- **Errors:** `400` missing fields, `401` wrong email or password

### PATCH /network/authentication/logout

Log the user out by replacing the `jwt` cookie with a short-lived dummy value (it expires after 10 seconds). The cookie is `httpOnly`.

- **Access:** Public
- **Body:** none
- **Success:** `200`

```json
{
  "status": "success"
}
```

> If you send the token in the `Authorization` header instead of the cookie, the client must also delete the token on its side.

### PATCH /network/authentication/updatePassword

Change the password of the logged-in user.

- **Access:** Authenticated
- **Body (JSON):**

```json
{
  "passwordCurrent": "StrongPass123",
  "password": "NewStrongPass456",
  "passwordConfirm": "NewStrongPass456"
}
```

| Field             | Description                 |
| ----------------- | --------------------------- |
| `passwordCurrent` | The user's current password |
| `password`        | The new password            |
| `passwordConfirm` | Must match the new password |

- **Success:** `200` with a new token (the old token should no longer be used)
- **Errors:** `400` user not found or passwords do not match, `401` current password is wrong or token is missing

### POST /network/authentication/forgetPassword

Send a password reset link to the user's email.

- **Access:** Public
- **Body (JSON):**

```json
{
  "email": "user@example.com"
}
```

- **Success:** `200`

```json
{
  "status": "success",
  "message": "Reset link sent to email"
}
```

- **Errors:** `404` no user with this email, `500` the email could not be sent (the reset token is discarded, so try again)

### PATCH /network/authentication/resetPassword/:token

Set a new password using the token from the reset email.

- **Access:** Public
- **URL param:** `token`, the raw token from the email link
- **Body (JSON):**

```json
{
  "password": "NewStrongPass456",
  "passwordConfirm": "NewStrongPass456"
}
```

- **Success:** `200` with a new token
- **Errors:** `400` token is invalid or expired, or passwords do not match

## Users


Base path: `/users` (adjust to match where the router is mounted)

## Access levels

| Level         | Applies to                                  | Requirement                         |
| ------------- | ------------------------------------------- | ----------------------------------- |
| Authenticated | `/me`, `/deleteMe`, `/updateMe`             | Valid token (`protect` middleware)  |
| Admin only    | `/`, `/:id`                                 | Authenticated + role `admin`        |

Errors: `401` if the token is missing or invalid, `403` if a non-admin calls an admin-only route.

## Endpoints overview

| Method   | URL          | Access        | Description                     |
| -------- | ------------ | ------------- | ------------------------------- |
| `GET`    | `/me`        | Authenticated | Get the current user's profile  |
| `PATCH`  | `/updateMe`  | Authenticated | Update the current user's data  |
| `DELETE` | `/deleteMe`  | Authenticated | Deactivate the current account  |
| `GET`    | `/`          | Admin         | List all users                  |
| `POST`   | `/`          | Admin         | Create a user                   |
| `GET`    | `/:id`       | Admin         | Get one user                    |
| `PATCH`  | `/:id`       | Admin         | Update one user                 |
| `DELETE` | `/:id`       | Admin         | Delete one user                 |

---

## 1. Get my profile

- **Method:** `GET`
- **URL:** `/users/me`
- **Access:** Authenticated

The `getMe` middleware sets the target ID to the current user's ID, then `getUser` returns that user.

### Success response

**Status:** `200 OK`

```json
{
  "status": "success",
  "data": {
    "user": {
      "_id": "665f1c2e9b1e8a0012a4d001",
      "name": "Ahmed Ali",
      "email": "ahmed@example.com",
      "photo": "https://example.com/photo.jpg",
      "role": "user"
    }
  }
}
```

---

## 2. Update my profile

- **Method:** `PATCH`
- **URL:** `/users/updateMe`
- **Access:** Authenticated
- **Content-Type:** `multipart/form-data`

Middleware chain: `uploadUserPhoto` (receives the file) → `resizeUserPhoto` (processes it) → `updateMe`.

### Body (form-data)

| Field   | Type   | Required | Description                 |
| ------- | ------ | -------- | --------------------------- |
| `photo` | file   | No       | New profile photo           |
| `name`  | string | No       | New name                    |

> Add any other fields your `updateMe` controller allows (e.g. `email`). Fields like `role` and `password` should be rejected here.

### Success response

**Status:** `200 OK`

```json
{
  "status": "success",
  "data": {
    "user": {
      "_id": "665f1c2e9b1e8a0012a4d001",
      "name": "Ahmed Ali",
      "photo": "user-665f1c2e-1734000000000.jpeg"
    }
  }
}
```

---

## 3. Delete my account

- **Method:** `DELETE`
- **URL:** `/users/deleteMe`
- **Access:** Authenticated

Deactivates the current user's account.

### Success response

**Status:** `204 No Content` (no body)

---

## 4. Get all users

- **Method:** `GET`
- **URL:** `/users`
- **Access:** Admin

### Success response

**Status:** `200 OK`

```json
{
  "status": "success",
  "results": 2,
  "data": {
    "users": [
      { "_id": "665f1c2e9b1e8a0012a4d001", "name": "Ahmed Ali", "role": "user" },
      { "_id": "665f1c2e9b1e8a0012a4d002", "name": "Sara Hassan", "role": "admin" }
    ]
  }
}
```

---

## 5. Create a user

- **Method:** `POST`
- **URL:** `/users`
- **Access:** Admin
- **Content-Type:** `application/json`

### Body

| Field      | Type   | Required | Description        |
| ---------- | ------ | -------- | ------------------ |
| `name`     | string | Yes      | Full name          |
| `email`    | string | Yes      | Unique email       |
| `password` | string | Yes      | Account password   |
| `role`     | string | No       | `user` or `admin`  |

### Success response

**Status:** `201 Created`

```json
{
  "status": "success",
  "data": {
    "user": {
      "_id": "665f1c2e9b1e8a0012a4d003",
      "name": "Mona Samir",
      "email": "mona@example.com",
      "role": "user"
    }
  }
}
```

---

## 6. Get one user

- **Method:** `GET`
- **URL:** `/users/:id`
- **Access:** Admin

| Param | Type       | Description |
| ----- | ---------- | ----------- |
| `id`  | `ObjectId` | User ID     |

### Success response

**Status:** `200 OK` — same shape as [Get my profile](#1-get-my-profile).

### Errors

| Status | When                  |
| ------ | --------------------- |
| 404    | No user with that ID  |

---

## 7. Update a user

- **Method:** `PATCH`
- **URL:** `/users/:id`
- **Access:** Admin
- **Content-Type:** `application/json`

Send only the fields to change (e.g. `name`, `email`, `role`).

### Success response

**Status:** `200 OK` — returns the updated user, same shape as above.

### Errors

| Status | When                  |
| ------ | --------------------- |
| 404    | No user with that ID  |

---

## 8. Delete a user

- **Method:** `DELETE`
- **URL:** `/users/:id`
- **Access:** Admin

### Success response

**Status:** `204 No Content` (no body)

### Errors

| Status | When                  |
| ------ | --------------------- |
| 404    | No user with that ID  |

---

## Posts

### POST /network/posts

Create a post.

- **Access:** Authenticated
- **Body:**

```json
{
  "content": "My first post!",
  "privacy": "public",
  "media": [{ "type": "image", "url": "https://example.com/photo.jpg" }]
}
```

- **Success:** `201`

```json
{
  "status": "success",
  "data": {
    "post": {
      "_id": "6660aa11bb22cc33dd44ee55",
      "author": "665f1c2e8a1b2c3d4e5f6a7b",
      "content": "My first post!",
      "media": [{ "type": "image", "url": "https://example.com/photo.jpg" }],
      "likesCount": 0,
      "commentCount": 0,
      "privacy": "public",
      "createdAt": "2026-12-08T10:15:00.000Z"
    }
  }
}
```

- **Errors:** `400` more than 10 media items or invalid data

### GET /network/posts

List posts.

- **Access:** Authenticated
- **Query:** `page`, `limit`, `sort`
- **Success:** `200` with an array of posts

### GET /network/posts/:id

Get one post.

- **Access:** Authenticated
- **Errors:** `404` post not found or inactive

### PATCH /network/posts/:id

Update your own post.

- **Access:** Authenticated (author only)
- **Body:** any of `content`, `privacy`, `media`
- **Errors:** `403` not the author, `404` not found

### DELETE /network/posts/:id

Delete your own post.

- **Access:** Authenticated (author only)
- **Success:** `204`

### GET /network/users/:userId/posts

List posts of a specific user.

- **Access:** Authenticated

### POST /network/posts/:id/like

Like or unlike a post (toggle).

- **Access:** Authenticated
- **Success:** `200`

```json
{
  "status": "success",
  "data": { "liked": true, "likesCount": 12 }
}
```

---

## Comments

### POST /network/posts/:postId/comments

Add a comment, or a reply when `parentCommentId` is sent.

- **Access:** Authenticated
- **Body:**

```json
{
  "content": "Great post!",
  "parentCommentId": "6661bb22cc33dd44ee55ff66"
}
```

`parentCommentId` is optional. Omit it for a top-level comment.

- **Success:** `201`

```json
{
  "status": "success",
  "data": {
    "comment": {
      "_id": "6661cc33dd44ee55ff66aa77",
      "author": "665f1c2e8a1b2c3d4e5f6a7b",
      "post": "6660aa11bb22cc33dd44ee55",
      "content": "Great post!",
      "parentComment": null,
      "repliesCount": 0,
      "likesCount": 0
    }
  }
}
```

- **Errors:** `400` empty or over 1000 characters, `404` post or parent comment not found

### GET /network/posts/:postId/comments

List top-level comments of a post.

- **Access:** Authenticated
- **Query:** `page`, `limit`

### GET /network/comments/:commentId/replies

List replies of a comment.

- **Access:** Authenticated

### PATCH /network/comments/:id

Edit your own comment.

- **Access:** Authenticated (author only)

### DELETE /network/comments/:id

Delete your own comment.

- **Access:** Authenticated (author only)
- **Success:** `204`

### POST /network/comments/:id/like

Like or unlike a comment (toggle).

- **Access:** Authenticated

---

## Follows

Base path: `/network/follow`

All endpoints require authentication (`Authorization: Bearer <token>`).

| Method | Endpoint             | Description                                                        |
| ------ | -------------------- | ------------------------------------------------------------------ |
| GET    | `/:userId/followers` | List a user's followers                                            |
| GET    | `/:userId/following` | List the users a user follows                                      |
| POST   | `/:userId`           | Follow a user (or send a follow request if the account is private) |
| DELETE | `/:userId`           | Unfollow a user / cancel a pending request                         |
| PUT    | `/:userId/accept`    | Accept a pending follow request                                    |
| PUT    | `/:userId/reject`    | Reject a pending follow request                                    |
| GET    | `/requests`          | List incoming pending follow requests                              |
| GET    | `/:userId/status`    | Get the follow status between the current user and `:userId`       |

---

### Follow a user

`POST /network/follow/:userId`

Creates a follow relation. If the target account is private, the status is `pending` and a `follow_request` notification is sent; otherwise the status is `accepted` and a `follow` notification is sent.

**Success — 200**

```json
{
  "status": "success",
  "message": "User followed successfully",
  "data": {
    "follow": {
      "status": "accepted",
      "following": {
        "_id": "64f1c2...",
        "name": "Jane Doe",
        "photo": "https://..."
      }
    }
  }
}
```

For a private account: `message` is `"Follow request sent"` and `status` is `"pending"`.

**Errors — 400**

| Message                              | Cause                                        |
| ------------------------------------ | -------------------------------------------- |
| `Invalid userId`                     | `:userId` is not a valid ObjectId            |
| `Users Cannot follow themselves`     | Source and target are the same user          |
| `Cannot find User with this <id> Id` | Target user does not exist                   |
| `Already following this user`        | A follow (or pending request) already exists |

---

### Unfollow a user

`DELETE /network/follow/:userId`

**Success — 202**

```json
{
  "status": "success",
  "message": "Account unfollowed successfully"
}
```

**Errors — 400:** `Invalid userId`, `You aren't following this account`

---

### Accept a follow request

`PUT /network/follow/:userId/accept`

`:userId` is the **follower** who sent the request. Sends a `follow` notification to that user.

**Success — 202**

```json
{
  "status": "success",
  "message": "Follow request accepted"
}
```

**Errors — 400:** `Invalid userId`, `Cannot found follow request`

---

### Reject a follow request

`PUT /network/follow/:userId/reject`

`:userId` is the **follower** who sent the request. The pending record is deleted.

**Success — 202**

```json
{
  "status": "success",
  "message": "Follow request rejected"
}
```

**Errors — 400:** `Invalid Id`, `Cannot found follow request`

---

### Get pending follow requests

`GET /network/follow/requests`

Returns the requests sent to the current user. Supports the standard query features `sort` and `fields`.

**Success — 200**

```json
{
  "status": "success",
  "data": {
    "requests": [
      {
        "_id": "65a0...",
        "follower": {
          "_id": "64f1...",
          "name": "John Smith",
          "photo": "https://..."
        },
        "following": "64e9...",
        "status": "pending"
      }
    ]
  }
}
```

---

### Get follow status

`GET /network/follow/:userId/status`

Returns the relation between the current user and `:userId`.

**Success — 200**

```json
{
  "status": "success",
  "data": {
    "isFollowing": false,
    "hasPendingRequest": true
  }
}
```

**Errors — 400:** `Invalid Id`

---

### Followers / Following lists

`GET /network/follow/:userId/followers`
`GET /network/follow/:userId/following`

Both are generated by the `getFollowList` factory, so the response shape follows that factory's output.

---

### Example (curl)

```bash
curl -X POST http://localhost:5000/network/follow/64f1c2a9e1b2c3d4e5f60718 \
  -H "Authorization: Bearer <token>"
```

## Notification

Base path: `/network/notifications`

All endpoints require authentication (`req.user` must be set by the auth middleware).
Every response follows this shape:

```json
{ "status": "success", "data": {} }
```

Errors are passed to the global error handler through `AppError` and carry the HTTP status shown in each endpoint below.

---

## Table of Contents

1. [Get notifications](#1-get-notifications)
2. [Mark one notification as read](#2-mark-one-notification-as-read)
3. [Mark all notifications as read](#3-mark-all-notifications-as-read)
4. [Delete a notification](#4-delete-a-notification)
5. [Get notification stats](#5-get-notification-stats)

---

## 1. Get notifications

Returns the authenticated user's active notifications, plus the unread count.

- **Method:** `GET`
- **URL:** `/network/notifications`
- **Auth:** Required

### Query parameters

Handled by `APIFeatures` (filtering, sorting, field limiting, pagination). Refer to the `APIFeatures` implementation for the exact supported keys (commonly `page`, `limit`, `sort`, `fields`).

### Populated fields

| Field      | Populated with  |
| ---------- | --------------- |
| `sender`   | `name`, `photo` |
| `entityId` | `content`       |

### Success response

**Status:** `200 OK`

```json
{
  "status": "success",
  "data": {
    "notifications": [
      {
        "_id": "665f1c2e9b1e8a0012a4d111",
        "recipient": "665f1c2e9b1e8a0012a4d001",
        "sender": {
          "_id": "665f1c2e9b1e8a0012a4d002",
          "name": "Ahmed Ali",
          "photo": "https://example.com/photo.jpg"
        },
        "type": "like",
        "entityId": {
          "_id": "665f1c2e9b1e8a0012a4d222",
          "content": "My first post"
        },
        "isRead": false,
        "readAt": null,
        "active": true,
        "createdAt": "2026-12-10T10:00:00.000Z"
      }
    ],
    "unreadNotificationCount": 3
  }
}
```

### Errors

| Status | Message                         | When                      |
| ------ | ------------------------------- | ------------------------- |
| 400    | `Cannot found the notification` | The query result is falsy |

---

## 2. Mark one notification as read

Marks a single notification as read and sets `readAt` to the current time.

- **Method:** `PUT`
- **URL:** `/network/notifications/:id/read`
- **Auth:** Required

### URL parameters

| Param | Type       | Description     |
| ----- | ---------- | --------------- |
| `id`  | `ObjectId` | Notification ID |

### Success response

**Status:** `200 OK`

```json
{
  "status": "success",
  "message": "Notification marked as read successfully.",
  "data": {
    "notification": {
      "_id": "665f1c2e9b1e8a0012a4d111",
      "isRead": true,
      "readAt": "2026-12-12T09:30:00.000Z"
    }
  }
}
```

### Errors

| Status | Message                     | When                                 |
| ------ | --------------------------- | ------------------------------------ |
| 400    | `Notification is not found` | No notification matches the given ID |

---

## 3. Mark all notifications as read

Marks all of the user's unread notifications as read.

- **Method:** `PUT`
- **URL:** `/network/notifications/read-all`
- **Auth:** Required
- **Body:** none

### Success response

**Status:** `200 OK`

```json
{
  "status": "success",
  "message": "All notifications marked as Read"
}
```

### Errors

| Status | Message                                                         | When                       |
| ------ | --------------------------------------------------------------- | -------------------------- |
| 400    | `Notifications  not found, or You don't have any Notifications` | The update result is falsy |

---

## 4. Delete a notification

Deletes a single notification.

- **Method:** `DELETE`
- **URL:** `/network/notifications/:id`
- **Auth:** Required

### URL parameters

| Param | Type       | Description     |
| ----- | ---------- | --------------- |
| `id`  | `ObjectId` | Notification ID |

### Success response

**Status:** `200 OK`

```json
{
  "status": "success",
  "message": "Notification deleted successfully"
}
```

### Errors

No endpoint-specific errors are returned. The response is `200` even if no notification matched.

---

## 5. Get notification stats

Returns total, unread, and per-type counts of the user's active notifications.

- **Method:** `GET`
- **URL:** `/network/notifications/stats`
- **Auth:** Required

### Success response

**Status:** `200 OK`

```json
{
  "status": "success",
  "data": {
    "stats": {
      "total": 12,
      "unread": 3,
      "byType": {
        "like": 5,
        "comment": 4,
        "follow": 3
      }
    }
  }
}
```

### Stats fields

| Field    | Type     | Description                                  |
| -------- | -------- | -------------------------------------------- |
| `total`  | `number` | All active notifications for the user        |
| `unread` | `number` | Active notifications where `isRead` is false |
| `byType` | `object` | Count of active notifications per `type`     |

---

## Notification model (fields used)

| Field       | Type       | Description                          |
| ----------- | ---------- | ------------------------------------ |
| `recipient` | `ObjectId` | User who receives the notification   |
| `sender`    | `ObjectId` | User who triggered it                |
| `type`      | `string`   | Notification type (like, comment...) |
| `entityId`  | `ObjectId` | Related entity (e.g. a post)         |
| `isRead`    | `boolean`  | Read state                           |
| `readAt`    | `Date`     | When it was read                     |
| `active`    | `boolean`  | Soft-delete / visibility flag        |
