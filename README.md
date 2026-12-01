# PulseWorks AI

A responsive React workspace dashboard starter built with Vite. It includes multi-page workspace navigation for Tasks, Analytics, and Settings, a live system connectivity banner, project navigation, task cards, team activity, and a task creation form validated with a strict Zod schema.

## Getting started

```sh
npm install
Copy-Item .env.example .env
npm run dev
```

Open the local URL printed by Vite. To create a production build, run `npm run build`.

## Backend API

The Express API uses MongoDB. Configure `MONGO_URI` and `CORS_ORIGINS` in `.env`
and start a local MongoDB instance, then run:

```sh
npm run dev:backend
```

The API listens on port `3000` by default. `CORS_ORIGINS` is a comma-separated
list of permitted browser origins; requests without an `Origin` header are
allowed for tools and server-to-server use. The API provides CRUD endpoints at
`/api/tasks` and `/api/users`, plus `/api/health`.

All create and update bodies are validated against strict schemas: unsupported
fields are rejected, accepted strings are trimmed, and MongoDB operators cannot
be supplied as fields. API errors use a consistent JSON response.

Run backend validation tests with `npm run test:backend`.

## Environment

| Variable | Description |
| --- | --- |
| `VITE_APP_NAME` | Workspace application name |
| `VITE_SYSTEM_BANNER` | Set to `false` to hide the connectivity banner |
| `PORT` | Backend port (defaults to `3000`) |
| `MONGO_URI` | MongoDB connection string |
| `CORS_ORIGINS` | Comma-separated browser origins allowed to call the API |

The Tasks page also reads up to five sample tasks from the public
[JSONPlaceholder todos API](https://jsonplaceholder.typicode.com/). This is a
read-only demo feed; it never sends workspace task data or credentials. The
response is size-limited and validated before display. If the service is
unavailable, the feed shows an error and a retry action.

