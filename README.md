# ShopFlow — Event-Driven E-Commerce Platform

## Architecture Overview
7 Spring Boot microservices communicating via Apache Kafka.

```
React (3000) → API Gateway (8080)
                    ↓
    ┌───────────────────────────────────┐
    │           Apache Kafka            │
    └───────────────────────────────────┘
         ↑            ↑           ↑
   User (8081) Product (8082) Order (8083)
                            Payment (8084)
                         Notification (8085)
```

## Key Patterns Implemented
| Pattern           | Where                                      |
|-------------------|--------------------------------------------|
| Saga (Choreography) | OrderService → Kafka → ProductService → PaymentService |
| Outbox Pattern    | OrderService writes events + data in one TX |
| CQRS              | Product write (MySQL) / read (search query) |
| Circuit Breaker   | PaymentService → Resilience4j               |
| SSE Real-time     | OrderController → React frontend            |
| Idempotent Consumer | Redis-based deduplication (extend yourself)|
| JWT Rotation      | AuthService → refresh token rotation        |

## Quick Start

### Prerequisites
- Java 17+, Maven 3.8+, Node 20+, Docker Desktop

### 1. Start Infrastructure
```bash
docker-compose up -d zookeeper kafka kafka-ui mysql redis prometheus grafana zipkin
```

### 2. Build All Services
```bash
mvn clean package -DskipTests
```

### 3. Run Each Service (in Eclipse or terminal)
```bash
# Run each in separate terminal / Eclipse Boot Dashboard
cd shopflow-gateway         && mvn spring-boot:run
cd shopflow-user-service    && mvn spring-boot:run
cd shopflow-product-service && mvn spring-boot:run
cd shopflow-order-service   && mvn spring-boot:run
cd shopflow-payment-service && mvn spring-boot:run
cd shopflow-notification-service && mvn spring-boot:run
```

### 4. Run Frontend
```bash
cd shopflow-frontend
npm install
npm run dev
# Open http://localhost:3000
```

### 5. Run Everything via Docker
```bash
mvn clean package -DskipTests
docker-compose up --build
```

## Service URLs (Local Dev)
| Service             | URL                          |
|---------------------|------------------------------|
| React Frontend      | http://localhost:3000        |
| API Gateway         | http://localhost:8080        |
| User Service Swagger| http://localhost:8081/swagger-ui.html |
| Product Service Swagger | http://localhost:8082/swagger-ui.html |
| Order Service Swagger | http://localhost:8083/swagger-ui.html |
| Kafka UI            | http://localhost:8090        |
| Prometheus          | http://localhost:9090        |
| Grafana             | http://localhost:3001 (admin/shopflow123) |
| Zipkin Tracing      | http://localhost:9411        |

## Eclipse Setup
1. Install **Spring Tools 4** from Eclipse Marketplace
2. Install **Lombok** plugin
3. File → Import → Maven → Existing Maven Projects → select `shopflow/` root
4. Enable annotation processing in each module's project settings
5. Use **Boot Dashboard** (Window → Show View → Boot Dashboard) to manage services

## Saga Flow — Order Placement
```
User → POST /api/orders
  ↓
OrderService.placeOrder()
  - Saves Order (PENDING) to MySQL
  - Writes OrderPlacedEvent to outbox_events (SAME TX)
  ↓
OutboxPublisher (every 5s)
  - Reads PENDING outbox events
  - Publishes to Kafka topic: order.placed
  ↓
ProductService.handleOrderPlaced()
  - Decrements stock atomically
  - Publishes to: inventory.reserved OR inventory.failed
  ↓
[inventory.reserved] → PaymentService.handleInventoryReserved()
  - Calls payment gateway (with Circuit Breaker)
  - Publishes to: payment.processed (SUCCESS or FAILED)
  ↓
[payment.processed SUCCESS] → OrderService → status = CONFIRMED
[payment.processed FAILED]  → OrderService → COMPENSATION:
  - status = CANCELLED
  - Publishes payment.failed → ProductService releases inventory
  ↓
NotificationService listens to all events → sends emails
```

## Interview Talking Points
- **Why Kafka over REST?** Services decouple — if Payment is down, the event waits in Kafka
- **Outbox Pattern?** Prevents dual-write problem — same transaction for DB + event
- **Idempotency?** Each event has UUID; consumers check Redis before processing  
- **Circuit Breaker?** Prevents cascade failure when payment gateway is slow
- **CQRS?** Separate read/write models — write to MySQL, read with projections
- **How to scale?** Add Kafka partitions + more consumer instances

## Environment Variables
| Variable       | Description              | Default       |
|----------------|--------------------------|---------------|
| MAIL_USERNAME  | SMTP email address       | (required)    |
| MAIL_PASSWORD  | SMTP app password        | (required)    |
| DOCKER_USERNAME| Docker Hub username      | (CI/CD only)  |
