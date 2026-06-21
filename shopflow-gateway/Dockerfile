FROM eclipse-temurin:17-jdk-alpine AS builder
WORKDIR /app
COPY target/*.jar app.jar
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
RUN addgroup -S shopflow && adduser -S shopflow -G shopflow
USER shopflow
COPY --from=builder /app/app.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java","-XX:+UseContainerSupport","-XX:MaxRAMPercentage=75.0","-jar","app.jar"]
