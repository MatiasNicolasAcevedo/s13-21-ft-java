# Imagen para desarrollo LOCAL (docker compose --profile app). No es la de producción (Vercel).
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# URL del back. Vite la fija al construir: para cambiarla hay que construir de nuevo.
ARG VITE_API_URL=http://localhost:8080
ENV VITE_API_URL=${VITE_API_URL}
# «true» ofrece entrar con la cuenta de demo.
ARG VITE_DEMO_LOGIN=
ENV VITE_DEMO_LOGIN=${VITE_DEMO_LOGIN}
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
