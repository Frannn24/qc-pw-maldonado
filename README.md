# SauceDemo - Pruebas E2E con Playwright y TypeScript

Suite automatizada sobre [saucedemo.com](https://www.saucedemo.com/) que cubre
login, inventario, carrito, checkout y enlaces a redes sociales.

## Demo y reporte de ejecución

El [reporte de ejecución](reporte-ejecucion/README.md) explica paso a paso qué se
prueba, cómo y por qué, con capturas y resultados.

## Requisitos e instalación

```bash
git clone https://github.com/Frannn24/qc-pw-maldonado.git
cd qc-pw-maldonado
```

Necesita Node.js LTS.

```bash
npm install
npx playwright install chromium
```

## Ejecución

```bash
# Suite completa de SauceDemo
npm run test:saucedemo

# Solo checkout
npm run test:checkout

# Un solo archivo
npx playwright test tests/saucedemo/SauceDemoSocialLink.spec.ts
```

## Reportes

### Últimas ejecuciones locales

Después de correr los tests, desde la consola:

```bash
# Playwright
npx playwright show-report

# Allure (requiere Java)
npm run allure:generate
npm run allure:open
```

El reporte de Playwright también se puede abrir con doble clic en
`playwright-report/index.html`.

El `index.html` de Allure **no** funciona con doble clic: el navegador bloquea
la carga de sus datos desde un archivo local y queda cargando. Hay que abrirlo
desde la consola.

### Ejecuciones de CI

En **Actions**, abrir la ejecución y descargar de **Artifacts**
`playwright-report` o `allure-report`. Se publican aunque haya fallos y
GitHub los elimina a los 30 días.

### Reportes guardados en el repositorio

La carpeta `reportes/` conserva tres versiones de forma permanente:

| Carpeta | Etapa | Tests en verde |
|---|---|---|
| `base-line` | Antes de los cambios | 12 |
| `social-link` | Con redes sociales | 18 |
| `second-scenario` | Con el segundo escenario | 22 |

Ejecutar desde la raíz del proyecto. Cada comando deja un servidor abierto;
se detiene con `Ctrl+C`.

**Baseline (12 tests)**

```bash
npx playwright show-report reportes/base-line/playwright-report
npx allure open reportes/base-line/allure-report
```

**Redes sociales (18 tests)**

```bash
npx playwright show-report reportes/social-link/playwright-report
npx allure open reportes/social-link/allure-report
```

**Segundo escenario (22 tests)**

```bash
npx playwright show-report reportes/second-scenario/playwright-report
npx allure open reportes/second-scenario/allure-report
```

### Ver el último reporte descargado desde GitHub

Lo más fácil es guardar las descargas en una carpeta `reporte-ci/`.

1. Crear la carpeta en la raíz del proyecto:

   ```bash
   mkdir reporte-ci
   ```

2. En **Actions**, abrir la última ejecución, descargar `playwright-report.zip`
   y `allure-report.zip`, y guardarlos en `reporte-ci/`.

3. Descomprimirlos (PowerShell):

   ```powershell
   Expand-Archive reporte-ci/playwright-report.zip reporte-ci/playwright-report -Force
   ```

   ```
   Expand-Archive reporte-ci/allure-report.zip reporte-ci/allure-report -Force
   ```

4. Abrirlos:

   ```bash
   npx playwright show-report reporte-ci/playwright-report
    ```

    ```
   npx allure open reporte-ci/allure-report
   ```

## Repetibilidad

- Los datos de login y checkout están en archivos JSON, sin valores aleatorios.
- Cada test usa un navegador aislado y arma su propio estado.
- No hay esperas fijas; se espera el estado de la interfaz.
- Los sitios de redes sociales se simulan, así que no se depende de ellos.
- La suite sí depende de que saucedemo.com esté disponible.

## Agregar un escenario de compra

Agregar un objeto en `data/saucedemo-checkout-scenarios.json`, sin tocar código:

| Campo | Contenido |
|---|---|
| `scenario` | Nombre único |
| `products` | Nombres exactos, en el orden en que se agregan |
| `customer` | `firstName`, `lastName`, `postalCode` (como texto) |
| `expected` | `subtotal`, `tax`, `total`, `confirmation` |

## Estructura

```text
tests/saucedemo/   Specs
tests/fixtures/    Fixtures de Playwright
pages/saucedemo/   Page Objects
utils/saucedemo/   Lectura y validación de los JSON
data/              Datos de prueba
```