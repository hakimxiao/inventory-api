# Inventory Management REST API

## Project Overview

Inventory Management REST API is a backend learning project for managing product records, stock quantities, and stock-movement history. It was used to practice backend engineering and a complete CI/CD delivery flow, from API implementation and automated tests to Docker image publishing and deployment on an Ubuntu home server.

## Technology Stack

- JavaScript ES Modules and Node.js 26
- Express.js 5
- PostgreSQL 16 with `pg` (node-postgres)
- Node.js built-in Test Runner
- ESLint and npm audit
- Docker and Docker Compose
- Git, GitHub, GitHub Actions, and GHCR

## Core Capabilities

- Create and retrieve products.
- Apply stock-in (`IN`) and stock-out (`OUT`) adjustments.
- Retrieve a product's stock-movement history.
- Validate product and stock-adjustment inputs.
- Preserve stock consistency using a transaction and row-level lock.
- Check API and PostgreSQL connectivity through `/health`.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check API and database connectivity |
| POST | `/products` | Create a product |
| GET | `/products` | List products |
| GET | `/products/:id` | Get a product by ID |
| POST | `/products/:id/adjustments` | Adjust stock |
| GET | `/products/:id/movements` | Get movement history |

See [API Reference](API_REFERENCE.md) for full request and response examples.

## CI/CD and Deployment

GitHub Actions CI runs ESLint, unit tests, PostgreSQL-backed integration tests, dependency audits, and Docker build verification. A separate CD workflow publishes the Docker image to GHCR after a push to `main`.

The GHCR image was deployed on an Ubuntu laptop using Docker Compose with PostgreSQL and a persistent named volume. The API was tested from a second laptop on the same local network, and database persistence was verified after container restart.

See [Architecture](ARCHITECTURE.md) and [CI/CD Evidence](CI_CD_AND_EVIDENCE.md).

## Repository

https://github.com/hakimxiao/inventory-api

## Scope Note

This is a learning/portfolio project. Authentication, authorization, rate limiting, TLS termination, and public-internet hardening are outside the current implementation scope. The home server's private LAN address is intentionally not recorded here.
