# PulseWorks AI

A responsive React workspace dashboard starter built with Vite. It includes multi-page workspace navigation for Tasks, Analytics, and Settings, a live system connectivity banner, project navigation, task cards, team activity, and a task creation form validated with a strict Zod schema.

## Getting started

```sh
npm install
Copy-Item .env.example .env
npm run dev
```

Open the local URL printed by Vite. To create a production build, run `npm run build`.
`npm run dev` starts both the Vite frontend and the Express API. Run
`npm run dev:frontend` or `npm run dev:backend` separately when needed.
In development, API and live updates use Vite's same-origin proxy so session
cookies work whether the frontend is opened at `localhost` or `127.0.0.1`.
Set `VITE_API_URL` only when connecting to an API hosted separately.

## Backend API

The Express API uses MongoDB. Configure `MONGO_URI`, `JWT_SECRET` (at least 32
characters), and `CORS_ORIGINS` in `.env` and start a local MongoDB instance,
then run:

```sh
npm run dev:backend
```

The API listens on port `3000` by default. `CORS_ORIGINS` is a comma-separated
list of permitted browser origins; requests without an `Origin` header are
allowed for tools and server-to-server use. Create accounts with
`POST /api/users/register` and sign in with `POST /api/users/login`.
Both return a seven-day JWT in an HttpOnly cookie. The cookie uses
SameSite=Lax locally and SameSite=None; Secure in production so browsers can
send it between the Vercel frontend and Render API over HTTPS. Use
`POST /api/users/logout` to clear it and `GET /api/users/me` to retrieve the
current account. Task endpoints require a signed-in user. User listing,
reading, editing (including role changes), and deletion require an admin;
registration always assigns the `member` role.

To bootstrap the first admin, register that account normally and promote it
directly in MongoDB (repeat with an existing admin thereafter):

```sh
mongosh "$MONGO_URI" --eval 'db.users.updateOne({email:"admin@example.com"}, {$set:{role:"admin"}})'
```

Admins cannot demote or delete the last remaining admin. In production, serve
the app and API over HTTPS so the session cookie is Secure.
Task images are uploaded to Cloudinary with `POST /api/tasks/attachments` and
stored as secure Cloudinary URLs on the task document. Configure
`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in
`.env` to enable uploads. Only JPEG, PNG, WebP, GIF, and AVIF images up to 5 MB
each are accepted (up to five images per task).
Tasks can also include up to five PDF, DOCX, or TXT documents (5 MB each).
Documents are stored as Cloudinary raw files. The AI workspace answers
questions against a task's documents using OpenAI embeddings and either MongoDB
Atlas Vector Search or Pinecone. Configure `OPENAI_API_KEY` and
`VECTOR_DB_PROVIDER` (`mongodb` or `pinecone`) on the backend. MongoDB is the
default; create an Atlas Vector Search index named `document_vector_index` on
the `documentchunks` collection with `embedding` as a 1536-dimensional cosine
vector, and `taskId` and `documentUrl` as filter fields. For Pinecone, create an
index with 1536 dimensions and configure its HTTPS host and API key. Documents are embedded
when a question is asked, and matching passages ground the answer.
The task form can summarize a task title and description through the
authenticated `POST /api/ai/summarize` proxy. Configure `OPENAI_API_KEY` on the
backend (and optionally `OPENAI_MODEL`) to enable it. The endpoint accepts at
most 10 requests per signed-in user every 15 minutes; the provider key is never
sent to the browser.

All create and update bodies are validated against strict schemas: unsupported
fields are rejected, accepted strings are trimmed, and MongoDB operators cannot
be supplied as fields. API errors use a consistent JSON response.

## Live activity and team chat

The backend attaches a Socket.IO server to the same HTTP port as the API. Its
handshake uses the existing HttpOnly session cookie, and only authenticated
accounts can join the workspace activity and chat channel. Keep the frontend
origin in `CORS_ORIGINS` when deploying the app and API on different origins.

Creating, updating, completing, reopening, or deleting a task adds a persisted
workspace activity item and broadcasts it to connected users. The notification
bell opens the activity feed and team chat. Chat messages are stored in MongoDB,
limited to 500 characters, and delivered live to other signed-in workspace
members.

Run backend validation tests with `npm run test:backend`. Auth and task/user CRUD
route tests run with `npm run test:jest`; they mock persistence and do not require
a MongoDB instance.

## Deploying to Vercel and Render

Deploy the frontend and API as separate services from this repository:

1. Import the repository into Vercel with the project root as its Root
   Directory and deploy once to get the frontend origin, such as
   `https://your-project.vercel.app`. Vercel uses `vercel.json` to build the
   Vite app and serve client-side routes.
2. Create a Render Web Service using `render.yaml`. Provide `MONGO_URI` for a
   hosted MongoDB database and set `CORS_ORIGINS` to the exact Vercel origin.
   Add any custom-domain origins as comma-separated values. Render generates
   `JWT_SECRET` from the Blueprint configuration. The API health check is
   available at `/api/health`.
3. The production frontend uses the Render API URL from `.env.production`.
   If `VITE_API_URL` is set in Vercel's project settings, update it to the same
   Render URL because Vercel environment variables override the file. Redeploy
   the frontend after changing it. If you change either public domain, update
   both service settings.

The `VITE_API_URL` value is public frontend configuration; never put API
secrets in Vercel `VITE_*` variables. Optional `CLOUDINARY_*`, `OPENAI_*`, and
vector database settings belong in the Render service environment.

## Environment

| Variable | Description |
| --- | --- |
| `VITE_APP_NAME` | Workspace application name |
| `VITE_API_URL` | Optional base URL for a separately hosted API |
| `VITE_SYSTEM_BANNER` | Set to `false` to hide the connectivity banner |
| `PORT` | Backend port (defaults to `3000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWTs (minimum 32 characters) |
| `CORS_ORIGINS` | Comma-separated browser origins allowed to call the API |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name used for task image uploads |
| `CLOUDINARY_API_KEY` | Cloudinary API key (server-side only) |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret (server-side only) |
| `OPENAI_API_KEY` | Server-side key for document embeddings and AI answers |
| `OPENAI_MODEL` | Chat completion model used for document answers |
| `OPENAI_EMBEDDING_MODEL` | Embedding model; must produce 1536 dimensions |
| `VECTOR_DB_PROVIDER` | `mongodb` (default) or `pinecone` |
| `MONGODB_VECTOR_INDEX` | Atlas Vector Search index name |
| `PINECONE_API_KEY` | Pinecone API key (only with the Pinecone provider) |
| `PINECONE_INDEX_HOST` | HTTPS host for the configured Pinecone index |

The Tasks page also reads up to five sample tasks from the public
[JSONPlaceholder todos API](https://jsonplaceholder.typicode.com/). This is a
read-only demo feed; it never sends workspace task data or credentials. The
response is size-limited and validated before display. If the service is
unavailable, the feed shows an error and a retry action.

