# PulseWorks AI

A responsive React workspace dashboard starter built with Vite. It includes a live system connectivity banner, project navigation, task cards, team activity, and a task creation form validated with a strict Zod schema.

## Getting started

```sh
npm install
Copy-Item .env.example .env
npm run dev
```

Open the local URL printed by Vite. To create a production build, run `npm run build`.

## Environment

| Variable | Description |
| --- | --- |
| `VITE_APP_NAME` | Workspace application name |
| `VITE_API_URL` | API base URL for future service integration |
| `VITE_SYSTEM_BANNER` | Set to `false` to hide the connectivity banner |

