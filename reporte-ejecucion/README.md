# Reporte de ejecución y demo - SauceDemo

Qué se prueba, cómo y por qué. Está pensado para seguirse de arriba hacia abajo
como demo de la suite, en unos 5 minutos.

## 1. Resultado

| Dato | Valor |
|---|---|
| Fecha | 16/12/2026 |
| Aplicación probada | https://www.saucedemo.com/ |
| Entorno local | Windows 11, Node 24.21.0, Playwright 1.64.1, Chromium |
| Comando | `npx playwright test tests/saucedemo` |
| Resultado | **22 aprobados, 0 fallidos, 0 inestables** |
| Repetibilidad (`--repeat-each=3`) | 66 de 66 aprobados |
| Chequeo de tipos (`npx tsc --noEmit`) | Sin errores |
| Último CI en `main` antes de este reporte | [En verde](https://github.com/Frannn24/qc-pw-maldonado/actions/runs/49718530517) |

| Área | Spec | Tests |
|---|---|---|
| Login | `SauceDemoLogin.spec.ts` | 3 |
| Inventario | `SauceDemoInventory.spec.ts` | 5 |
| Carrito y checkout (4 por cada uno de 2 escenarios) | `SauceDemoCheckoutTest.spec.ts` | 8 |
| Redes sociales (2 por cada una de 3 redes) | `SauceDemoSocialLink.spec.ts` | 6 |
| **Total** | | **22** |

El detalle test por test, con sus pasos, está en
[`playwright-report/index.html`](playwright-report/index.html). GitHub no
muestra el HTML renderizado; después de clonar, desde la raíz del proyecto:

```bash
npx playwright show-report reporte-ejecucion/playwright-report
```

## 2. Cómo se prueba

| Capa | Carpeta | Responsabilidad | Por qué |
|---|---|---|---|
| Specs | `tests/saucedemo/` | Qué se verifica, en pasos (`test.step`) | El reporte se lee como acciones de usuario |
| Page Objects | `pages/saucedemo/` | Selectores e interacciones | Un cambio de pantalla se corrige en un solo lugar |
| Datos | `data/` | Escenarios en JSON | Se agregan casos sin tocar código |
| Providers | `utils/saucedemo/` | Leer y validar el JSON | Un dato mal cargado falla con un mensaje claro |
| Fixtures | `tests/fixtures/` | Abrir el login e iniciar sesión | Evita repetir la preparación |

## 3. Paso a paso

### 3.1 Login (3 tests)

| Caso | Cómo | Se espera | Por qué |
|---|---|---|---|
| `standard_user` | Completar usuario y clave, enviar | Llega a `inventory.html` | Es la puerta de entrada al resto de los flujos |
| `locked_out_user` | Igual | Mensaje de usuario bloqueado | Un usuario bloqueado no debe entrar |
| Clave incorrecta | Igual | Mensaje de credenciales inválidas | Se rechaza y se informa el motivo |

![Error de usuario bloqueado](capturas/01-login-bloqueado.png)

Las credenciales son las de prueba que publica el propio sitio en su pantalla de
login; no son secretos.

### 3.2 Inventario (5 tests)

| Caso | Cómo y qué se verifica | Por qué |
|---|---|---|
| Muestra productos | URL correcta y al menos un producto, con nombre y precio | Sin catálogo no hay compra |
| Orden A a Z | Ordenar y comparar cada nombre con el siguiente | Comprueba el resultado, no solo que se pueda elegir la opción |
| Precio de mayor a menor | Ordenar y comparar los precios como números | Igual que el anterior |
| Precio de menor a mayor | Igual, en sentido inverso | Igual que el anterior |
| Detalle de producto | Abrirlo y verificar URL, nombre, descripción, precio, imagen y botón | El detalle debe corresponder al producto elegido |

![Inventario con los productos del segundo escenario agregados](capturas/02-inventario.png)

### 3.3 Redes sociales (6 tests)

Para X, Facebook y LinkedIn:

1. **Destino:** el enlace del pie tiene el `href` exacto y `target="_blank"`.
2. **Apertura:** al hacer clic se abre una pestaña nueva con esa URL; se cierra
   y SauceDemo sigue en el inventario.

**Por qué así:** son sitios externos que no controlamos. La respuesta se simula
con `context.route`, así el resultado no depende de que estén disponibles. La
consigna pide validar el enlace y la apertura, no su contenido.

![Enlaces sociales en el pie de página](capturas/03-redes-sociales.png)

### 3.4 Carrito y checkout (8 tests)

Los datos salen de `data/saucedemo-checkout-scenarios.json`:

| Escenario | Productos | Cliente | Subtotal | Impuesto | Total |
|---|---|---|---|---|---|
| Dos productos | Backpack, Bike Light | Test User, 12345 | $39.98 | $3.20 | $43.18 |
| Cuatro productos | Bike Light, Bolt T-Shirt, Fleece Jacket, Onesie | Jane Doe, 54321 | $83.96 | $6.72 | $90.68 |

Cada escenario ejecuta cuatro tests:

| Test | Qué se verifica | Por qué |
|---|---|---|
| Agregar al carrito | Contador, cantidad y nombres en el carrito | Lo elegido es lo que queda guardado |
| Eliminar del carrito | Quitar el primero deja exactamente el resto | No se deben perder otros productos |
| Agregar y quitar desde el detalle | El botón cambia y el contador desaparece | El estado se mantiene coherente |
| Checkout completo | Recorrido de abajo | Es el flujo principal de compra |

**Checkout completo, paso a paso** (capturas del escenario de cuatro productos):

**Paso 1.** Iniciar sesión, agregar los productos y comprobar los nombres en el
carrito. *Por qué:* un error acá invalida todo lo que sigue.

![Carrito](capturas/04-carrito.png)

**Paso 2.** Completar nombre, apellido y código postal del escenario.
*Por qué:* son obligatorios para llegar al resumen.

![Datos de envío](capturas/05-datos-envio.png)

**Paso 3.** En el resumen, comparar cantidad, nombres, subtotal, impuesto y
total. *Por qué:* es donde un error de cálculo afectaría al cliente. Los valores
esperados están escritos en el JSON y no se calculan en el test, para que el
test no repita la lógica que está controlando.

![Resumen del pedido](capturas/06-resumen.png)

**Paso 4.** Finalizar y esperar el mensaje `Thank you for your order!`.
*Por qué:* confirma que la compra de prueba terminó. No hay pagos reales.

![Confirmación](capturas/07-confirmacion.png)

## 4. ¿La suite detecta errores?

Sobre una copia del proyecto se cambió el total esperado del segundo escenario
de `$90.68` a `$90.69` y se ejecutó el spec de checkout: **1 fallido y 7
aprobados**.

```text
completa el checkout (checkout exitoso con cuatro productos)
  › Verifica el resumen y los importes del pedido

Expected: "Total: $90.69"
Received: "Total: $90.68"
```

El fallo indica el escenario, el paso y la diferencia. El repositorio conserva
el valor correcto.

## 5. Ejecución en CI

El workflow [`playwright.yml`](../.github/workflows/playwright.yml) corre en cada
push y Pull Request hacia `main` y `develop`:

1. Instala dependencias y Chromium.
2. Ejecuta solo `tests/saucedemo`, el alcance del trabajo.
3. Publica `playwright-report` y `allure-report` aunque haya fallos.

En CI cada test fallido se reintenta hasta 2 veces y se guarda una traza del
primer reintento. Los artefactos duran 30 días.

## 6. Cumplimiento de la consigna

| Requisito | Evidencia |
|---|---|
| Enlaces de X, Facebook y LinkedIn | Sección 3.3 |
| Dos compras desde JSON, sin datos en el test | Sección 3.4 |
| Validar carrito, resumen, importes y confirmación | Sección 3.4, pasos 1 a 4 |
| CI en Pull Request con reporte publicado | Sección 5 |
| README con comando, reporte y repetibilidad | [README principal](../README.md) |

## 7. Limitaciones y mejoras posibles

- La suite depende de que saucedemo.com esté disponible.
- Solo se ejecuta en Chromium.
- No hay casos negativos de checkout, por ejemplo campos vacíos.
- No se prueba el orden de Z a A.
- Algunas aserciones leen el valor una sola vez
  (`expect(await ...).toBe(...)`); conviene pasarlas a aserciones que reintentan.
- El spec de checkout repite el login en lugar de usar el fixture de sesión
  iniciada.
