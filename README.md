# PulseWorks AI

A responsive React workspace dashboard starter built with Vite. It includes multi-page workspace navigation for Tasks, Analytics, and Settings, a live system connectivity banner, project navigation, task cards, team activity, and a task creation form validated with a strict Zod schema.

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
| `VITE_SYSTEM_BANNER` | Set to `false` to hide the connectivity banner |

The Tasks page also reads up to five sample tasks from the public
[JSONPlaceholder todos API](https://jsonplaceholder.typicode.com/). This is a
read-only demo feed; it never sends workspace task data or credentials. The
response is size-limited and validated before display. If the service is
unavailable, the feed shows an error and a retry action.

