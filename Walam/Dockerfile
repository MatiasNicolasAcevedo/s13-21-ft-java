FROM maven:3.9-eclipse-temurin-21-alpine AS build
WORKDIR /app
# Las dependencias van en su propia capa: cambiar el código no las baja de nuevo.
COPY pom.xml ./
RUN mvn -B -q dependency:go-offline
COPY src src
# Los tests corren en scripts/verify.sh: necesitan Docker.
RUN mvn -B -q package -DskipTests && java -Djarmode=tools -jar target/*.jar extract --layers --destination extracted --application-filename app.jar

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
# De lo que menos cambia a lo que más.
COPY --from=build /app/extracted/dependencies/ ./
COPY --from=build /app/extracted/spring-boot-loader/ ./
COPY --from=build /app/extracted/snapshot-dependencies/ ./
COPY --from=build /app/extracted/application/ ./
USER app
EXPOSE 8080
HEALTHCHECK --interval=5s --timeout=3s --start-period=60s --retries=12 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/actuator/health || exit 1
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
