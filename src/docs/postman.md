# Postman Guide

## Files

Keep these in the repository:

```
postman/
├── social-backend.postman_collection.json
└── local.postman_environment.json
```

## Import

1. Open Postman and click **Import**.
2. Drop in both JSON files.
3. Select the **Local** environment in the top-right dropdown.

## Environment Variables

| Variable    | Example value                   | Purpose                        |
| ----------- | ------------------------------- | ------------------------------ |
| `baseUrl`   | `http://localhost:3000/network` | Prefix for every request       |
| `token`     | _(set automatically)_           | JWT used by protected requests |
| `postId`    | _(set automatically)_           | Last created post              |
| `commentId` | _(set automatically)_           | Last created comment           |

## Authorization

Set the collection's **Authorization** tab to:

- **Type:** Bearer Token
- **Token:** `{{token}}`

Every request inherits it, so you never paste a token by hand.

## Save the Token Automatically

In the **Tests** tab of the `login` and `signup` requests, add:

```js
const res = pm.response.json();
if (res.token) {
  pm.environment.set("token", res.token);
}
```

## Save Ids Automatically

In the **Tests** tab of `Create Post`:

```js
const res = pm.response.json();
pm.environment.set("postId", res.data.post._id);
```

In the **Tests** tab of `Create Comment`:

```js
const res = pm.response.json();
pm.environment.set("commentId", res.data.comment._id);
```

Then use `{{postId}}` and `{{commentId}}` in later URLs, for example:

```
POST {{baseUrl}}/posts/{{postId}}/comments
```

## Uploading a Photo

1. Open `PATCH {{baseUrl}}/users/updateMe`.
2. Go to **Body → form-data**.
3. Add a key named `photo`, change its type to **File**, and choose an image.

## Suggested Test Order

1. Sign up, then log in
2. Update profile photo
3. Create a post
4. Like the post
5. Comment, then reply
6. Follow another user
7. Delete the comment and the post

## Exporting After Changes

Whenever you add or change a request, re-export the collection (**Collection → Export → v2.1**) and overwrite the file in `postman/` so the repository stays in sync.