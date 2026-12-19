# Inventory Management REST API

[![Inventory API CI](https://github.com/hakimxiao/inventory-api/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/hakimxiao/inventory-api/actions/workflows/ci.yml)
[![Inventory API CD](https://github.com/hakimxiao/inventory-api/actions/workflows/cd.yml/badge.svg?branch=main)](https://github.com/hakimxiao/inventory-api/actions/workflows/cd.yml)

A backend and DevOps learning project that demonstrates a complete application delivery workflow: REST API development, PostgreSQL integration, automated testing, containerization, GitHub Actions CI/CD, publishing to GitHub Container Registry (GHCR), and deployment to an Ubuntu home server.

> This repository is a learning/portfolio project. It is not presented as a fully hardened public production service.

## Project goals

- Build a modular REST API using JavaScript ES Modules and Express 5.
- Persist product and stock-movement data in PostgreSQL.
- Protect stock consistency with database transactions and row-level locking.
- Automate quality, test, security-audit, and Docker-build checks in CI.
- Publish versioned Docker images to GHCR after changes reach `main`.
- Run the published image with PostgreSQL on an Ubuntu home server.

## Features

- Product creation and product listing/detail retrieval.
- Stock-in (`IN`) and stock-out (`OUT`) adjustments.
- Stock-movement history for each product.
- SKU uniqueness and input validation.
- Non-negative stock enforcement.
- Transactional stock changes using `BEGIN`, `SELECT ... FOR UPDATE`, `COMMIT`, and `ROLLBACK`.
- Health endpoint that checks database connectivity.

## Technology stack

| Area | Technology |
|---|---|
| Runtime | Node.js 26, JavaScript ES Modules |
| HTTP API | Express.js 5 |
| Database | PostgreSQL 16, `pg` (node-postgres) |
| Tests | Node.js built-in Test Runner |
| Code quality | ESLint |
| Security checks | `npm audit` |
| Containerization | Docker, Docker Compose |
| CI/CD | GitHub Actions |
| Image registry | GitHub Container Registry (GHCR) |
| Server environment | Ubuntu Linux, Docker Desktop / Docker Engine |

## Architecture

The application follows a layered backend structure: routes → controllers → services → repositories → PostgreSQL. The delivery pipeline validates changes before building and publishing the container image.

See [System Architecture](docs/ARCHITECTURE.md) for runtime and CI/CD diagrams.

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | Check API and database connectivity |
| `POST` | `/products` | Create a product |
| `GET` | `/products` | List products |
| `GET` | `/products/:id` | Retrieve one product |
| `POST` | `/products/:id/adjustments` | Apply stock-in or stock-out |
| `GET` | `/products/:id/movements` | Retrieve stock-movement history |

See [API Reference](docs/API_REFERENCE.md) for request bodies, response examples, validation rules, and status codes.

## Run locally with Docker Compose

### Prerequisites

- Git
- Docker Engine or Docker Desktop
- Docker Compose plugin

### 1. Clone the repository

```bash
git clone https://github.com/hakimxiao/inventory-api.git
cd inventory-api
```

### 2. Create your local environment file

```bash
cp .env.example .env
```

Edit `.env` and replace the example database password with a strong local development password. Keep `.env` private; it is excluded from Git.

### 3. Build and start the application

```bash
docker compose up -d --build
```

The repository's `compose.yml` builds the API image from the local Dockerfile and starts PostgreSQL. The database initialization script is mounted into PostgreSQL's initialization directory.

### 4. Verify the containers and API

```bash
docker compose ps
curl -i http://localhost:3000/health
```

The health endpoint should return HTTP `200` when the API can connect to PostgreSQL.

### 5. Stop the development stack

```bash
docker compose down
```

This stops and removes the containers but keeps the named database volume. **Do not use `docker compose down -v` unless you intentionally want to delete the local database volume and its data.**

## Run checks locally

Install dependencies:

```bash
npm ci
```

Run ESLint:

```bash
npm run lint
```

Run unit tests:

```bash
npm run test:unit
```

Run integration tests:

```bash
npm run test:integration
```

Integration tests require a reachable PostgreSQL test database with the migration applied. The CI workflow provisions a PostgreSQL 16 service container and applies the migration before running the integration suite.

The current repository contains 18 unit test cases and 13 integration scenarios.

## CI/CD workflow

### Continuous Integration

The `Inventory API CI` workflow runs on pushes, pull requests, and manual dispatch. It checks:

1. ESLint code quality.
2. Unit tests.
3. Integration tests against PostgreSQL 16.
4. Dependency security audits (`npm audit` and `npm audit --omit=dev`).
5. Docker image build verification, which waits for the four preceding jobs.

The `main` branch is protected by required CI status checks before a pull request can be merged.

### Continuous Deployment

The `Inventory API CD` workflow runs when a commit is pushed to `main`. It builds and publishes the image to GHCR using the workflow-provided `GITHUB_TOKEN`.

Published image:

```text
ghcr.io/hakimxiao/inventory-api:latest
```

The workflow also publishes a commit-specific tag in the form `sha-<commit-sha>`.

- [CI workflow runs](https://github.com/hakimxiao/inventory-api/actions/workflows/ci.yml)
- [CD workflow runs](https://github.com/hakimxiao/inventory-api/actions/workflows/cd.yml)
- [GHCR package](https://github.com/users/hakimxiao/packages/container/package/inventory-api)

More detail and a screenshot checklist are available in [CI/CD and Evidence](docs/CI_CD_AND_EVIDENCE.md).

## Home server deployment

The published GHCR image was deployed to an Ubuntu laptop used as a flexible home server. Docker Compose runs the API and PostgreSQL as separate containers, with a persistent named volume for database storage. The API was verified from a second laptop on the same local network, and persistence was checked after restarting the containers.

The home-server deployment uses its own Compose configuration and environment file. Do not copy server credentials into this repository. Do not publish a private LAN address in public documentation; use a placeholder such as `<UBUNTU_LAN_IP>` in examples.

## Repository structure

```text
inventory-api/
├── .github/
│   └── workflows/
│       ├── ci.yml
│       ├── cd.yml
│       └── fundamentals.yml
├── database/
│   └── migrations/
│       └── 001_create_inventory_tables.sql
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API_REFERENCE.md
│   ├── CI_CD_AND_EVIDENCE.md
│   └── PORTFOLIO_SCREENSHOTS.md
├── src/
│   ├── config/
│   ├── controllers/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   ├── app.js
│   └── server.js
├── tests/
│   ├── integration/
│   └── unit/
├── .dockerignore
├── .env.example
├── .gitignore
├── Dockerfile
├── compose.yml
├── eslint.config.js
├── package.json
└── package-lock.json
```

## Design notes and current scope

- The API currently has no authentication or authorization layer.
- The API is intended for local development and controlled home-server learning; do not expose it directly to the public internet without additional security, TLS, access control, and operational hardening.
- The home-server LAN address is intentionally not hard-coded in this README because it can change between networks.

## Documentation

- [System Architecture](docs/ARCHITECTURE.md)
- [API Reference](docs/API_REFERENCE.md)
- [CI/CD and Evidence](docs/CI_CD_AND_EVIDENCE.md)
- [Portfolio Screenshot Checklist](docs/PORTFOLIO_SCREENSHOTS.md)
- [Project Overview](docs/PROJECT-OVERVIEW.md)

## Repository

[github.com/hakimxiao/inventory-api](https://github.com/hakimxiao/inventory-api)
