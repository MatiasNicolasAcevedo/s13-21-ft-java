# Publicar EcoPay

Publicar el back es decisión del dueño: necesita un servidor con costo. La demo online sin servidor es otra cosa: [T-032](tasks/T-032-online-demo.md).

## En un servidor propio, con Docker
Hace falta una máquina Linux con Docker, Compose v2 y unos 2 GB de memoria, un dominio que apunte a ella y los puertos 80 y 443 abiertos.

1. **Configurar.** Los comentarios del archivo dicen cómo generar cada valor.
   ```bash
   cp deploy/.env.example deploy/.env
   ```
2. **Levantar.** El certificado de HTTPS se pide solo.
   ```bash
   docker compose -f deploy/compose.yml --profile https up -d --build --wait
   ```
3. **Comprobar.** Tiene que responder `{"status":"UP",…}`. Sirve para un monitor: pasa por nginx, el back y la base.
   ```bash
   curl https://TU-DOMINIO/actuator/health
   ```

| Servicio | Qué hace | Hacia afuera |
|---|---|---|
| `https` | Caddy: certificado y HTTPS | 80 y 443 |
| `client` | nginx: front, cabeceras de seguridad, compresión, caché y paso de `/api` y `/auth` al back | solo `127.0.0.1:8080` |
| `server` | API | nada |
| `db` | PostgreSQL | nada |

**Con un proxy propio:** no uses el perfil `https` y apuntá el proxy a `127.0.0.1:8080`. Tiene que conservar `Host` y mandar `X-Forwarded-Proto` y `X-Forwarded-For`; si no, el ingreso responde 403 «Invalid CORS request». En nginx:
```nginx
proxy_set_header Host $http_host;
proxy_set_header X-Forwarded-Proto $scheme;
proxy_set_header X-Forwarded-For $remote_addr;
```

**Datos de demo:** poné `DEMO_LOGIN=true` antes de construir y después cargalos. La contraseña de esas cuentas es pública.
```bash
COMPOSE_FILE=deploy/compose.yml ./scripts/seed-demo.sh
```

**Copia de la base.** Hacela antes de cada actualización y guardala fuera del servidor: tiene datos personales. El segundo comando comprueba que se puede leer.
```bash
docker compose -f deploy/compose.yml exec -T db pg_dump -U walam -Fc walam > ecopay.dump
```
```bash
docker compose -f deploy/compose.yml exec -T db pg_restore --list < ecopay.dump
```

**Actualizar:** `git pull` y el mismo comando del paso 2. Las migraciones de la base corren solas.

**Volver a la versión anterior o recuperar la copia.** Borra la base actual y pone la de la copia: se pierde lo que pasó después.
1. Frená el back y volvé al código de la copia (`git checkout <commit>`).
   ```bash
   docker compose -f deploy/compose.yml stop server
   ```
2. Recreá la base. Restaurar encima no alcanza: quedarían las tablas de la versión nueva.
   ```bash
   docker compose -f deploy/compose.yml exec -T db dropdb -U walam --maintenance-db=postgres --force walam
   ```
   ```bash
   docker compose -f deploy/compose.yml exec -T db createdb -U walam --maintenance-db=postgres walam
   ```
   ```bash
   docker compose -f deploy/compose.yml exec -T db pg_restore -U walam -d walam --single-transaction < ecopay.dump
   ```
3. Repetí el paso 2 de la instalación.

**Apagar:** `docker compose -f deploy/compose.yml --profile https down`. Con `-v` también borra los datos.

## Front y back en proveedores distintos
- **Back:** la imagen de `Walam/Dockerfile`, con `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, un `JWT_SECRET` propio y `CORS_ALLOWED_ORIGINS` con la dirección del front. Health: `/actuator/health`.
- **Front:** `npm run build` en `Walam_Front/` con `VITE_API_URL` igual a la dirección del back, sin barra final. Se fija al construir: para cambiarla hay que construir de nuevo. Cualquier ruta que no sea un archivo tiene que devolver `index.html`.
- El límite de intentos de ingreso está en el nginx de este repo. Sin él, hay que ponerlo en el proveedor.

## Límites
- Una sola copia de cada servicio. El límite de ingresos es de 30 por minuto por dirección, con un margen de 20.
- Sin recuperación de contraseña: la app no manda correos.
- El dinero es ficticio. No cargues datos personales reales.
