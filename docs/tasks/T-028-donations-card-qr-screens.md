# T-028 · Build donations, card, QR, profile and help
- Estado: En revisión · Etapa: 3 · Esfuerzo: L · Ejecuta: 🧠 modelo de frontera (nube)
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
- [x] `./scripts/verify.sh` pasa y la cobertura no baja
- [x] Recorridos 5, 7 y 8 de la spec probados a 375 y 1280 px contra el back
- [x] Ningún enlace muerto

## Notas de implementación
- El impacto dibuja una sierra por donación, hasta completar el paisaje con cinco.
- El QR lleva el enlace `/pagar/{código}`: se abre con la cámara del celular, pide entrar si hace falta y vuelve al cobro. Lo dibuja `qrcode.react`, sin pedirle nada a otro sitio.
- Quien cobra no tiene que recargar: el cobro se consulta cada 3 segundos mientras está pendiente.
- La tarjeta pausada se ve así en su pantalla y en el inicio. El número y el código se piden solo al tocar «Ver datos».
- Divisas y recuperar contraseña ya habían salido con T-027 y T-026.

## Resultado
- PR: #15 · Qué cambió: donaciones con impacto, tarjeta, cobrar y pagar con QR, mis datos, alias y CVU, ayuda; salieron los componentes del diseño anterior · Pendientes → la portada (T-029)
