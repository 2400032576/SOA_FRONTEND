# QuickBite SOA Platform

The workspace contains the React/Vite frontend and six Spring Boot services: ServiceRegistry, ApiGateway, AuthService, RestaurantService, OrderService, and PaymentService.

## Run the backend

Install and start Docker Desktop, then run from the workspace root:

```powershell
docker compose up --build
```

Open the frontend at `http://localhost:3002`. The API Gateway is exposed at `http://localhost:19080`, Eureka at `http://localhost:19161`, and the individual services on host ports 19081 through 19084. Nginx forwards frontend `/api` requests to the gateway inside the Compose network.

## Run the frontend

In a second terminal:

```powershell
npm install
npm run dev -- --port 3001
```

Open `http://localhost:3001`. Backend mode is enabled by default. Set `VITE_USE_BACKEND=false` to use the original local mock data instead. Set `VITE_GATEWAY_URL` to change the Vite proxy target, or `VITE_API_BASE_URL` to bypass the proxy with a direct API base URL.

## API routes

- `POST /api/auth/register` creates an account and returns a signed development JWT.
- `GET /api/restaurants` and `/api/restaurants/menu` return the seeded catalog.
- Restaurant menu changes are available through `PUT /api/restaurants/menu`, `PUT /api/restaurants/menu/{itemId}/availability`, and `DELETE /api/restaurants/menu/{itemId}`.
- `GET /api/orders`, `POST /api/orders`, and `PUT /api/orders/{orderId}/status` support the order workflow.
- OrderService calls PaymentService through Eureka and OpenFeign when an order is submitted.

The services currently keep data in memory, so orders, registrations, and menu edits reset when their containers restart. Payment authorization is a development stub, not a production payment integration. Configure `QUICKBITE_JWT_SECRET` before deploying outside a local development environment.

