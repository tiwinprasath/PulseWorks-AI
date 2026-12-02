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
Task images are uploaded to Cloudinary with `POST /api/tasks/attachments` and
stored as secure Cloudinary URLs on the task document. Configure
`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in
`.env` to enable uploads. Only JPEG, PNG, WebP, GIF, and AVIF images up to 5 MB
each are accepted (up to five images per task).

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
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name used for task image uploads |
| `CLOUDINARY_API_KEY` | Cloudinary API key (server-side only) |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret (server-side only) |

The Tasks page also reads up to five sample tasks from the public
[JSONPlaceholder todos API](https://jsonplaceholder.typicode.com/). This is a
read-only demo feed; it never sends workspace task data or credentials. The
response is size-limited and validated before display. If the service is
unavailable, the feed shows an error and a retry action.

