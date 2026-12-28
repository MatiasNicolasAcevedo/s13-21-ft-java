# Cambios

Los cambios que nota quien usa, levanta o despliega la app. Formato de [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).

## Sin publicar (v1.0.0)

Primera versión numerada. Se compara con lo que dejó el equipo en 2024.

### Nuevo
- Cobrar y pagar con QR, con vencimiento a los 30 minutos.
- Impacto de las donaciones, por proyecto.
- Tarjeta virtual que se pide, se consulta y se pausa.
- Actividad con búsqueda, filtros, comprobantes y resumen del mes.
- Transferencias por alias, CVU o número de cuenta, con el nombre de quien recibe antes de confirmar.
- Dos cuentas de demo con movimientos, y una versión de la app que funciona sin back.
- Guía y archivos para desplegarla con Docker, con HTTPS opcional.

### Cambiado
- Diseño nuevo en todas las pantallas, pensado para celular y escritorio.
- Java 21, Spring Boot 4, React 19, Vite 8 y Tailwind 4.
- El esquema de la base se versiona con Flyway y los importes son decimales exactos. Una base local anterior no sirve: se borra con `docker compose down -v`.
- Los contenedores corren sin root y usan una sola dirección para el front y la API.

### Corregido
- Una operación que falla ya no se muestra como hecha, y reintentar no mueve el dinero dos veces.
- Dos operaciones al mismo tiempo ya no dejan mal el saldo.
- Se sacaron las opciones que no hacían nada.

### Seguridad
- Cada persona ve y mueve solo lo suyo. Antes, la API mostraba los datos de todas las cuentas sin pedir sesión.
- No quedan credenciales en el código, y la clave que firma las sesiones se configura en cada entorno.
- Límite de intentos de ingreso en los contenedores.
