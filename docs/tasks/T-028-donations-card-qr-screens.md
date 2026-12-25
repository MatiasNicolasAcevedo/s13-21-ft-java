# T-028 · Build donations, card, QR, profile and help
- Estado: Lista · Etapa: 3 · Esfuerzo: L · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `feat/T-028-donations-card-qr-screens` (desde `develop` actualizado) · Depende de: T-024 y T-027 · Spec/ADR: [spec wallet](../specs/wallet.md)
- Revisa: 🧠 sesión nueva

## Por qué
QR y «Ver más» no hacen nada; divisas muestra cotizaciones fijas de 2024.

## Objetivo
Todas las opciones del menú funcionan, o no están.

## Alcance
- Donaciones con impacto, tarjeta, cobrar y pagar con QR, perfil y ayuda.
- Quitar divisas y recuperar contraseña, que no tienen nada detrás.
- **No incluye:** cámara para leer el QR: se paga desde el enlace o el código.

## Criterios de aceptación
- [ ] `./scripts/verify.sh` pasa y la cobertura no baja
- [ ] Recorridos 5, 7 y 8 de la spec probados a 375 y 1280 px contra el back
- [ ] Ningún enlace muerto

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Pendientes → …
