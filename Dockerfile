FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /workspace
COPY pom.xml .
COPY ApiGateway ApiGateway
COPY AuthService AuthService
COPY OrderService OrderService
COPY PaymentService PaymentService
COPY RestaurantService RestaurantService
COPY ServiceRegistry ServiceRegistry
ARG MODULE=ApiGateway
RUN mvn -B -pl ${MODULE} -am package -DskipTests

FROM eclipse-temurin:17-jre
ARG MODULE=ApiGateway
COPY --from=build /workspace/${MODULE}/target/*.jar /app/app.jar
EXPOSE 8080 8081 8082 8083 8084 8761
ENTRYPOINT ["java", "-jar", "/app/app.jar"]