FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Vacía: la API está en la misma dirección que el front y nginx se la pasa al back. Vite la fija al construir.
ARG VITE_API_URL=
ENV VITE_API_URL=${VITE_API_URL}
# «true» ofrece entrar con la cuenta de demo.
ARG VITE_DEMO_LOGIN=
ENV VITE_DEMO_LOGIN=${VITE_DEMO_LOGIN}
RUN npm run build

# nginx sin root: escucha en el 8080.
FROM nginxinc/nginx-unprivileged:1.30-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=5s --timeout=3s --retries=12 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
