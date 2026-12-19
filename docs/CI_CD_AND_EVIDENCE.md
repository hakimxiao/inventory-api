# CI/CD Pipeline and Evidence

## Workflow links

- [Inventory API CI](https://github.com/hakimxiao/inventory-api/actions/workflows/ci.yml)
- [Inventory API CD](https://github.com/hakimxiao/inventory-api/actions/workflows/cd.yml)
- [GitHub Container Registry package](https://github.com/users/hakimxiao/packages/container/package/inventory-api)

## Continuous Integration

The CI workflow runs on `push`, `pull_request`, and manual `workflow_dispatch` events. Its jobs are:

| Job | What it verifies |
|---|---|
| Code Quality - ESLint | Runs `npm ci` and `npm run lint`. |
| Unit Testing | Runs `npm run test:unit` with Node.js 26. |
| Integration Testing | Starts PostgreSQL 16 as a GitHub Actions service, applies the SQL migration, and runs `npm run test:integration`. |
| Security Audit | Runs `npm audit` and `npm audit --omit=dev`. |
| Docker Image Build | Waits for the other four jobs, builds `inventory-api:ci`, and inspects the resulting image. |

The workflow also configures npm dependency caching and concurrency cancellation for superseded runs on the same ref.

## Pull request quality gate

The `main` branch is protected by required status checks. The required CI checks are:

- Code Quality - ESLint
- Unit Testing
- Integration Testing
- Security Audit
- Docker Image Build

A pull request should not be merged until its required checks pass. The branch protection configuration is managed in GitHub repository settings, not in the workflow YAML file.

## Continuous Deployment

The CD workflow runs when commits are pushed to `main`:

1. Checks out the repository.
2. Sets up Docker Buildx.
3. Authenticates to GHCR using `GITHUB_TOKEN` with `packages: write` permission.
4. Generates Docker metadata tags.
5. Builds and pushes the image.

Published image reference:

```text
ghcr.io/hakimxiao/inventory-api:latest
```

A commit-specific tag is also published using this pattern:

```text
 ghcr.io/hakimxiao/inventory-api:sha-<full-commit-sha>
```

The `latest` tag points to the most recently published image from the `main` branch; the SHA tag identifies a specific source commit.

## Failure simulation and recovery

The project practice included controlled failures on a separate test branch:

- ESLint failure: an unused variable was introduced to confirm the lint job fails.
- Unit-test failure: a deliberately failing assertion was introduced to confirm the unit-test job fails.
- Docker-build failure: a `COPY` instruction referenced a missing file to confirm Docker build verification fails.
- Recovery: the deliberately failing files/instruction were removed or restored and the pipeline was run again.

The failure-simulation branch was a learning branch and should not be merged into `main`.

## Deployment validation

The published image was pulled onto a separate Ubuntu laptop and deployed with Docker Compose alongside PostgreSQL. The user verified:

- API and database containers started; PostgreSQL reported healthy.
- The health endpoint responded from Ubuntu.
- The API was reachable from a separate Windows laptop on the same LAN.
- Product creation, retrieval, stock adjustment, and movement-history requests were exercised.
- Database data remained available after restarting the containers, confirming the named volume persisted the data.

This demonstrates deployment and LAN reachability, not public internet hosting.

## Evidence links and screenshots

Use the live workflow links and the screenshot checklist in [PORTFOLIO_SCREENSHOTS.md](PORTFOLIO_SCREENSHOTS.md). Screenshots should be captured from the actual GitHub Actions, GHCR, and Docker Desktop pages. Do not create mock screenshots or include secrets, access tokens, passwords, or private environment-file contents.
