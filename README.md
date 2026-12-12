# OpenDoor Homes — Technical Implementation

A course project implementing a containerized real-estate search experience with PostgreSQL, an Express/TypeScript API, and an accessible React/TypeScript client.

## Requirements

- Docker Desktop with Docker Compose
- Git (optional, for version control)
- Node.js 20+ and npm (only if running outside Docker)

## Start the full stack

```bash
cp .env.example .env
docker compose up --build -d
docker compose ps
```

Open the client at <http://localhost:3001>. The API is at <http://localhost:5002>; the health endpoint is <http://localhost:5002/health>.

The initial PostgreSQL schema and sample records are loaded on the first database start. For a production-style multi-stage build, run `docker compose -f docker-compose.prod.yml up --build -d`; the client is served by Nginx and the API runs in a Node runtime image. The named `pgdata` volume preserves data through `docker compose down` and `docker compose up -d`. To intentionally erase the database and rerun the seed script, use `docker compose down -v` (this permanently deletes the local database volume).

## Check the endpoints

```bash
curl -i http://localhost:5002/health
curl -s http://localhost:5002/api/properties
curl -s 'http://localhost:5002/api/properties?minPrice=700000&propertyType=condo'
curl -s http://localhost:5002/api/sponsors
```

The properties endpoint accepts `search` (title, city or ZIP), `minPrice`, `maxPrice`, and `propertyType` (`single-family`, `condo`, `townhouse`). Price values are validated and SQL parameters are bound safely.

## Stop the stack

```bash
docker compose down
```

This keeps database data. Use `docker compose down -v` only when you want a full reset.

## Run client checks locally

```bash
cd client
npm install
npm test
npm run lint
npm run build
```

## Architecture

- `client/`: React UI, search filters, property cards, sponsor aside, favorites in local storage, and component tests.
- `server/`: Express routes, PostgreSQL connection pool, health check, and validation for dynamic search.
- `server/db/init.sql`: schema and sample property/sponsor records.
- `shared/types.ts`: shared data contracts.
- `docker-compose.yml` and `docker-compose.prod.yml`: development and production-style services with a health check, persistent volume and bridge network. The production API and client use multi-stage Dockerfiles.
- `.github/workflows/ci.yml`: client typecheck, tests and production build on pushes and pull requests.

## Accessibility included

Semantic landmarks, a skip link, explicit form labels, keyboard-operable controls, a live result-count announcement, descriptive image alternatives, visible focus outlines, responsive layouts, and reduced-motion support. Run Lighthouse and axe locally and document actual results in `EVIDENCE.md`; no audit is claimed as already completed.

## Before submitting

1. Start the app and confirm the health and frontend checks in `EVIDENCE.md`.
2. Run the tests and production build.
3. Complete Lighthouse and axe checks and write the actual results in `EVIDENCE.md`.
4. If the class requires a repository URL, create a GitHub repository, commit these files, push them, and submit its URL. If file upload is accepted, upload the provided ZIP.
5. Do not upload your `.env` file if you add private credentials.

## Notes

The example property and sponsor photos load from Unsplash, and the sponsor CTA points to a placeholder `example.com` URL. Replace both with instructor-approved content before a public deployment.
