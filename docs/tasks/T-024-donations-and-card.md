# T-024 · Add donations with impact and a manageable card
- Estado: Lista · Etapa: 2 · Esfuerzo: M · Ejecuta: 🧠 modelo de frontera (nube)
- Rama: `feat/T-024-donations-and-card` (desde `develop` actualizado) · Depende de: T-023 · Spec/ADR: [spec wallet](../specs/wallet.md)
- Revisa: 🧠 sesión nueva

## Por qué
Donar es hoy una extracción sin destino, con logos de ONG reales. La tarjeta se crea de nuevo en cada clic, y número y CVV viajan siempre.

## Objetivo
Donaciones a proyectos ficticios con su impacto, y una tarjeta que se pide una vez y se puede pausar.

## Alcance
- Proyectos ambientales ficticios en una migración; donación con equivalencia declarada como ilustrativa.
- Tarjeta: pedir una sola vez, pausar y reactivar; número completo y CVV solo en un pedido aparte.
- `SecureRandom` para tarjeta, cuenta, CVU y alias.
- **No incluye:** pagos con la tarjeta.

## Criterios de aceptación
- [ ] `./scripts/verify.sh` pasa y la cobertura no baja
- [ ] Pedir la tarjeta dos veces devuelve la misma
- [ ] El perfil nunca incluye el CVV
- [ ] Las historias 5 y 7 de la spec tienen test de integración

## Notas de implementación
- Hecho: … · Pendiente: … · Próximo paso: …

## Resultado
- PR: #N · Qué cambió: … · Pendientes → …
