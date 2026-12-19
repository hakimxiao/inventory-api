# System Architecture

## 1. Runtime architecture

The API uses a layered structure. HTTP requests enter Express routes, are handled by controllers, validated and coordinated by services, then sent to repositories that execute parameterized SQL against PostgreSQL.

```mermaid
flowchart LR
    Client[HTTP Client<br/>Windows / Browser / curl] --> API[Express 5 API]
    API --> Routes[Product Routes]
    Routes --> Controller[Controllers]
    Controller --> Service[Services and Validation]
    Service --> Repository[Repositories]
    Repository --> DB[(PostgreSQL 16)]
    API -. health check .-> DB
```

## 2. Layer responsibilities

| Layer | Responsibility |
|---|---|
| Routes | Maps HTTP methods and paths to controller functions. |
| Controllers | Reads request parameters/body and formats HTTP responses. |
| Services | Applies validation and business rules, and translates domain errors. |
| Repositories | Executes SQL through `pg`; contains database transaction logic. |
| PostgreSQL | Stores products, stock movements, migration tracking, and constraints. |

## 3. Stock-adjustment transaction

Stock adjustment uses a database transaction and locks the product row before calculating the new stock quantity. This prevents concurrent updates from reading and overwriting the same stock value without coordination.

```mermaid
sequenceDiagram
    participant C as API Controller
    participant S as Product Service
    participant R as Product Repository
    participant DB as PostgreSQL

    C->>S: adjustProductStock(productId, payload)
    S->>S: Validate type, quantity, note, and ID
    S->>R: adjustStock(...)
    R->>DB: BEGIN
    R->>DB: SELECT product FOR UPDATE
    DB-->>R: Locked product row
    R->>R: Calculate stock_after
    alt Product missing or insufficient stock
        R->>DB: ROLLBACK
        R-->>S: Domain error
        S-->>C: Error response
    else Adjustment is valid
        R->>DB: UPDATE products
        R->>DB: INSERT stock_movements
        R->>DB: COMMIT
        R-->>S: Updated product and movement
        S-->>C: Success response
    end
```

## 4. Delivery architecture

```mermaid
flowchart TD
    Dev[Developer workstation] --> Push[Push branch / open Pull Request]
    Push --> CI[GitHub Actions CI]
    CI --> Q[ESLint]
    CI --> U[Unit tests]
    CI --> I[Integration tests + PostgreSQL 16]
    CI --> A[npm audit]
    Q --> B[Docker build verification]
    U --> B
    I --> B
    A --> B
    B --> PR[Required checks pass on Pull Request]
    PR --> Merge[Merge to main]
    Merge --> CD[GitHub Actions CD]
    CD --> GHCR[(GitHub Container Registry)]
    GHCR --> Pull[Ubuntu Home Server pulls image]
    Pull --> Compose[Docker Compose]
    Compose --> API[Inventory API container]
    Compose --> PG[(PostgreSQL container + persistent volume)]
    API --> PG
```

## 5. Home server runtime

The home-server deployment runs the API and PostgreSQL as separate containers under Docker Compose. The API connects to PostgreSQL over the Compose network using the database service name. PostgreSQL data is stored in a named Docker volume, not in the disposable container filesystem.

The API was tested from a second laptop on the same local network. This demonstrates LAN connectivity; it does not mean the service is publicly reachable from the internet.

## 6. Data model

```mermaid
erDiagram
    PRODUCTS ||--o{ STOCK_MOVEMENTS : has
    PRODUCTS {
        bigint id PK
        varchar name
        varchar sku UK
        numeric price
        integer stock
        timestamptz created_at
        timestamptz updated_at
    }
    STOCK_MOVEMENTS {
        bigint id PK
        bigint product_id FK
        varchar movement_type
        integer quantity
        integer stock_before
        integer stock_after
        varchar note
        timestamptz created_at
    }
```

Database constraints enforce unique SKU, non-negative price and stock, valid movement types (`IN`/`OUT`), positive movement quantity, and consistency between `stock_before`, `quantity`, and `stock_after`.
