# Guía visual de EcoPay
- Estado: Aprobada para implementar · Autor: 🧠 · Fecha: 2026-12-25

## Idea
La tarjeta original de EcoPay dibuja sierras superpuestas en verdes. Esa imagen pasa a ser la identidad: **capas de sierra** que aparecen en la portada, en la tarjeta y en el impacto, donde cada donación suma una capa. El resto de la app queda sobrio para que se lean los números.

## Base
| Qué | Valor |
|---|---|
| Fondo / superficie | `#F4F7F2` / `#FFFFFF` |
| Texto / secundario | `#12261D` / `#4D6358` |
| Marca (monte) | `#0E4A34` |
| Acción (hoja) | `#1B7F46`, con texto blanco |
| Acento (sol), solo para impacto y donaciones | `#F6C445` |
| Entra dinero / error | `#1B7F46` con «+» / `#B3261E` |
| Títulos y saldo | Familjen Grotesk 600 |
| Texto | Figtree 400 y 600, 16 px como mínimo en campos; importes con `tabular-nums` |
| Radios | 8 px en controles, 16 px en superficies, 24 px en la tarjeta |

Las tipografías se sirven desde la app, sin pedirlas a otro sitio. Se mantienen el logo y el nombre.

## Estructura
- **Celular (desde 360 px):** barra inferior con Inicio, Actividad, Transferir, Tarjeta y Más.
- **Escritorio (desde 1024 px):** barra lateral con las mismas secciones y contenido de hasta 1120 px; el inicio usa dos columnas, saldo y actividad.
- Una acción principal por pantalla. Las operaciones son páginas con pasos, no tablas ni diálogos.
- La altura la define el contenido: nada de alturas fijas ni scroll dentro de scroll.

## Reglas
- Importes: `$ 12.500,00`. El signo y la palabra acompañan al color; nunca color solo.
- Cada pantalla tiene cuatro estados: cargando, con datos, vacía (con la acción para empezar) y error (con reintento).
- Un botón dice lo que hace («Transferir $ 5.000,00») y se deshabilita mientras se envía.
- Se ofrece entrar con la cuenta de demo solo si `VITE_DEMO_LOGIN` lo habilita.
- Contraste AA, foco visible, objetivos de 44 px, un `h1` por página, etiqueta en cada campo.
- Movimiento corto (hasta 200 ms) y nulo con `prefers-reduced-motion`.
- Sin logos de bancos, billeteras ni ONG reales, y sin fotos que simulen usuarios.
- Textos en español rioplatense, de vos, cortos y concretos.

## Cómo se controla
Cada PR con pantallas adjunta capturas a 375 y 1280 px y se revisa contra esta guía.
