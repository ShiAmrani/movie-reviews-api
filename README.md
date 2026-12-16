# Movie Reviews API

REST API for movies and reviews: Node.js, Express, TypeScript, MongoDB (Mongoose), JWT, Swagger and Jest.

## Run

Needs Node.js 20 or newer.

```bash
npm install
npm run dev:memory
```

This uses a temporary in-memory MongoDB, so there is nothing else to install. The data is deleted when the server stops. The first run downloads MongoDB (about 800MB).

- Swagger: http://localhost:3000/api-docs
- Demo admin: `admin@example.com` / `admin123`

To keep the data, use a real MongoDB: copy `.env.example` to `.env`, fill it in and run `npm run dev`.

| Variable | Meaning | Default |
|---|---|---|
| `PORT` | Server port | `3000` |
| `MONGO_URI` | MongoDB address | `mongodb://127.0.0.1:27017/movie-reviews` |
| `JWT_SECRET` | Secret that signs the tokens | random on every start |
| `JWT_EXPIRES_IN` | How long a token is valid | `1d` |
| `AUTH_RATE_LIMIT` | Login and register attempts per IP in 15 minutes | `20` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_USERNAME` | Admin account, created on startup | not created |

## Test

```bash
npm test                     # everything
npx jest tests/unit          # functions and middleware on their own
npx jest tests/integration   # services with a database
npx jest tests/api           # HTTP requests to the whole app
```

The tests use an in-memory MongoDB. The project was built with TDD: each feature has a commit with failing tests, followed by a commit with the code.

## Structure

```
src/
  routes/        which URL goes to which controller, and who may use it
  controllers/   read the request, call a service, send the response
  services/      the logic, without Express
  models/        Mongoose models
  validators/    zod schemas for the input
  middlewares/   JWT, validation and error handling
  utils/         AppError and permission checks
  config/        environment variables and database connection
  docs/          Swagger documentation
tests/           unit, integration and api
```

## Endpoints

| Method | Path | Who |
|---|---|---|
| POST | `/api/auth/register` | everyone |
| POST | `/api/auth/login` | everyone |
| GET | `/api/auth/me` | logged in |
| GET | `/api/users` | admin |
| GET | `/api/users/:id` | everyone |
| PATCH | `/api/users/:id/role` | admin |
| DELETE | `/api/users/:id` | the user or an admin |

## Design decisions

The assignment leaves some details open. This is what we chose:

- **Registration always creates a regular user.** The first admin comes from the environment variables, and can promote other users.
- **The role is read from the database on every request**, so a role change or a deleted account takes effect immediately, even for a token that was already issued.
- **An admin cannot change their own role**, so the system is not left without an admin by mistake.
- **The public profile does not show the email.**
- **There is no default JWT secret in the code**, because the repository is public and anyone could use it to forge tokens.
- **Login gives the same answer for a wrong password and an unknown email**, so it does not reveal who is registered.
- **All errors have the same shape:** `{ "error": { "message": "...", "details": [] } }`. `details` appears only for validation errors.
