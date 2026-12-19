# Portfolio Screenshot Checklist

The workflow badges in the root README are live status indicators. Add a small set of real screenshots to make the portfolio easier to review.

Suggested destination: `docs/assets/`. Use PNG or JPEG files and keep each image focused on one piece of evidence.

| Suggested filename | What to capture | Notes |
|---|---|---|
| `01-ci-success.png` | Successful `Inventory API CI` run showing all five CI jobs. | Show the run summary and green checks. |
| `02-pr-quality-gate.png` | Pull Request showing required CI checks passed before merge. | Hide irrelevant browser tabs or personal notifications. |
| `03-cd-success.png` | Successful `Inventory API CD` run. | Show the publish job completed successfully. |
| `04-ghcr-tags.png` | GHCR package page showing `latest` and a `sha-...` tag. | Do not expose credentials or private package settings. |
| `05-home-server-containers.png` | Docker Desktop showing the API and PostgreSQL production containers. | Show PostgreSQL as healthy and API as running. |
| `06-cross-device-test.png` | A successful health response viewed from the Windows laptop. | Replace or crop the private LAN IP if preferred; do not show private details. |
| `07-persistence-test.png` | Evidence that product data remains after container restart. | Capture before/after output or the final retained record. |

When the screenshots are added, link them from the README or this document, for example:

```markdown
![CI workflow success](assets/01-ci-success.png)
```

Only add screenshots after capturing the real result. Do not add empty placeholders as if they were proof.
