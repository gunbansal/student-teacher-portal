# Docker Compose

This repository includes Dockerfiles for the frontend, backend, and a simple database initializer, plus a `docker-compose.yml` to run them together.

Services:
- db: Holds the SQLite database files in `/data` (named volume `db_data`). The `init.sh` script copies the initial `database/` folder contents into the volume on first startup.
- backend: Node.js app. The backend expects DB files at `/data/portal.db` and `/data/login.db`. Environment variables set in `docker-compose.yml` point to these files.
- frontend: Built with Node and served by Nginx (multi-stage Dockerfile). Nginx proxies `/api/` to the backend service.

How to run:
1. Build and start:

   docker-compose up --build

2. Open the frontend at: http://localhost (port 80)
3. The backend API will be available at http://localhost/api (proxied by Nginx to the backend container).

Notes & troubleshooting:
- If you already have a `portal.db` on your host and want it available inside containers, stop the compose stack and copy it into the named volume or change `docker-compose.yml` to bind-mount your host `database/` folder to the `db` service's `/data`.
- Backend `PORTAL_DB` and `LOGIN_DB` paths are set via env vars in `docker-compose.yml`. If you change the volume mount point, update these accordingly.
- The frontend uses a relative base URL (`/api`) so Nginx can proxy API calls to the backend. If you prefer to run the frontend outside Docker, set `REACT_APP_API_URL` to `http://localhost:5000/api`.
