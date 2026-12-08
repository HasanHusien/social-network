# Architecture

## Overview

The project follows a **modular, feature-based architecture**. Each feature (users, posts, comments, follows, authentication) lives in its own module with its own model, controller, routes, and validation. Shared logic lives in `factories`, `middlewares`, and `utils`.

## Request Flow

```mermaid
flowchart LR
  Client --> Router[Routes]
  Router --> MW[Middlewares<br/>auth, upload, validation]
  MW --> Controller
  Controller --> Model[Mongoose Model]
  Model --> DB[(MongoDB)]
  Controller --> Response[JSON Response]
  Controller -. error .-> ErrorHandler[Global Error Handler]
  MW -. error .-> ErrorHandler
```

1. The client sends an HTTP request.
2. The router matches the path and runs the route's middlewares (JWT check, file upload, validation).
3. The controller runs the business logic and talks to Mongoose models.
4. The result is returned as JSON.
5. Any error thrown anywhere is caught by `catchAsync` and handled by the global error handler.

## Folder Structure

```
src/
├── common/         Shared types and interfaces
├── config/         Environment variables and database connection
├── constants/      httpStatus.ts and other constants
├── data/           Seed or static data
├── factories/      Generic CRUD handlers: getAll, getOne, updateOne, deleteOne
├── integrations/   External services
├── loaders/        App bootstrap: express, mongoose, routes
├── middlewares/    protect (JWT), restrictTo, errorHandler, validators
├── modules/
│   ├── authentication/
│   ├── users/
│   ├── posts/
│   ├── comments/
│   └── follows/
└── utils/          AppError, catchAsync, filterObj
```

### Anatomy of a module

```
modules/users/
├── user.model.ts        Mongoose schema and model
├── user.controller.ts   Request handlers
└── user.routes.ts       Route definitions
```

## Key Design Decisions

### 1. CRUD factories
Common operations (`getAll`, `getOne`, `updateOne`, `deleteOne`) are written once in `factories/crud.ts` and reused by passing a model:

```ts
const getAllUsers = getAll(User);
const getUser = getOne(User);
const updateUser = updateOne(User);
const deleteUser = deleteOne(User);
```

This removes duplicated code and keeps controllers focused on feature-specific logic.

### 2. Centralized error handling
- `AppError` represents expected, operational errors with a status code.
- `catchAsync` wraps async handlers so rejected promises reach the error handler automatically.
- A single global middleware formats every error response.

### 3. JWT authentication
A `protect` middleware reads the `Authorization: Bearer <token>` header, verifies the token, loads the user, and attaches it to `req.user`.

### 4. Image uploads
Multer keeps the file in memory (`memoryStorage`), a file filter rejects non-images, and Sharp processes the image before it is saved.

### 5. Soft delete
Posts include an `isActive` flag so content can be hidden without being destroyed.

### 6. Denormalized counters
`likesCount`, `commentCount`, and `repliesCount` are stored on documents so lists load fast without counting arrays on every request.

## Error Response Shape

```json
{
  "status": "fail",
  "message": "Not an image! Please upload only images"
}
```

## Conventions

- **Language:** TypeScript with strict typing
- **Formatting:** Prettier
- **Status codes:** use constants from `constants/httpStatus.ts`, never raw numbers
- **Routes:** plural nouns, nested where a resource belongs to another (`/posts/:postId/comments`)