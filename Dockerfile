FROM maven:3.9-eclipse-temurin-21 AS build
# force rebuild v2
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn -DskipTests package -U

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
CMD ["sh", "-c", "java -Dspring.datasource.username=postgres.mdvprgluinzuxklbkwcq -jar app.jar --server.port=${PORT:-8080}"]
