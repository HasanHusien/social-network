# Database

**MongoDB** accessed through **Mongoose**.

## Entity Relationship Diagram

```mermaid
erDiagram
  USER ||--o{ POST : writes
  USER ||--o{ COMMENT : writes
  POST ||--o{ COMMENT : has
  COMMENT ||--o{ COMMENT : "replies (parentComment)"
  USER }o--o{ POST : likes
  USER }o--o{ COMMENT : likes
  USER ||--o{ FOLLOW : follower
  USER ||--o{ FOLLOW : following
```

## Collections

### User

| Field       | Type     | Notes                                  |
| ----------- | -------- | -------------------------------------- |
| `_id`       | ObjectId | Primary key                            |
| `name`      | String   | Required                               |
| `email`     | String   | Required, unique, lowercase            |
| `password`  | String   | Hashed, `select: false`                |
| `photo`     | String   | Profile photo path or URL              |
| `createdAt` | Date     | Auto (timestamps)                      |
| `updatedAt` | Date     | Auto (timestamps)                      |

> Adjust this table to match your actual `User` schema (for example `username`, `bio`, `role`).

### Post

| Field          | Type                | Notes                                         |
| -------------- | ------------------- | --------------------------------------------- |
| `_id`          | ObjectId            | Primary key                                   |
| `author`       | ObjectId → User     | Required                                      |
| `content`      | String              | Post text                                     |
| `media`        | Array (max 10)      | Items of type `image` or `video` with a URL   |
| `likes`        | Array of ObjectId   | Users who liked the post                      |
| `likesCount`   | Number              | Denormalized counter                          |
| `commentCount` | Number              | Denormalized counter                          |
| `privacy`      | String              | Visibility level of the post                  |
| `isActive`     | Boolean             | Soft-delete flag                              |
| `createdAt`    | Date                | Auto                                          |
| `updatedAt`    | Date                | Auto                                          |

### Comment

| Field           | Type                 | Notes                                              |
| --------------- | -------------------- | -------------------------------------------------- |
| `_id`           | ObjectId             | Primary key                                        |
| `author`        | ObjectId → User      | Required                                           |
| `post`          | ObjectId → Post      | Required                                           |
| `content`       | String               | Required, max 1000 characters                      |
| `parentComment` | ObjectId → Comment   | `null` for top-level comments, set for replies     |
| `repliesCount`  | Number               | Denormalized counter                               |
| `likes`         | Array                | Items: `{ user: ObjectId, createdAt: Date }`       |
| `likesCount`    | Number               | Denormalized counter                               |
| `createdAt`     | Date                 | Auto                                               |
| `updatedAt`     | Date                 | Auto                                               |

**Indexes:** `post`, `parentComment`, `createdAt` (for fast comment and reply lists).

### Follow

| Field       | Type            | Notes                          |
| ----------- | --------------- | ------------------------------ |
| `_id`       | ObjectId        | Primary key                    |
| `follower`  | ObjectId → User | The user who follows           |
| `following` | ObjectId → User | The user being followed        |
| `createdAt` | Date            | Auto                           |

**Indexes:** unique compound index on `{ follower, following }` to prevent duplicate follows.

## Relationships Summary

| Relationship               | Type          | Implementation                         |
| -------------------------- | ------------- | -------------------------------------- |
| User → Posts               | One to many   | `Post.author` references `User`        |
| Post → Comments            | One to many   | `Comment.post` references `Post`       |
| Comment → Replies          | One to many   | `Comment.parentComment` self-reference |
| User ↔ Post (likes)        | Many to many | `Post.likes` array of user ids         |
| User ↔ User (follow)       | Many to many | `Follow` collection                    |

## Design Notes

- **References over embedding** for users, posts, and comments, because they grow without a clear limit.
- **Embedded `media` array** (max 10 items) since media never exists without its post.
- **Counters** are updated together with the action that changes them (like, comment, reply).