![Captura de pantalla](./screenshots/captura.png)
# ESAN Horarios

Aplicación web interactiva para la gestión y creación de horarios académicos de la Universidad ESAN, desarrollada con TanStack Start y HeroUI.
[Ver la página](https://esanhorarios.vercel.app)

## Cómo Usar

1. **Importa el archivo Excel** con horarios disponibles
2. **Selecciona tu ciclo académico** desde el menú desplegable
3. **Arrastra o selecciona tus cursos** desde la lista hacia los slots de horario
4. **Personaliza tu horario** pulsando el boton de personalizar
5. **Comparte tu horario** exportándolo como imagen

## Características

### Gestión de Cursos
- **10 ciclos académicos** completamente configurados
- **Sistema de créditos** automático para cada curso
- **Sistema anticonflicto** para evitar cursos que se superpongan

### Personalización Visual
- **7 paletas de colores** temáticas diferentes
- **Interfaz drag & drop** intuitiva para organizar horarios
- **Cálculo de créditos totales** en tiempo real

### Procesamiento de Archivos
- **Importación de archivos Excel** con horarios disponibles
- **Mapeo automático** de nombres de cursos
- **Validación de formatos** y manejo de errores

### Funciones de Compartir
- **Exportación a imagen** del horario creado
- **Función de copiado** integrada
- **Exportación a Excel** del horario creado

## Inicio Rápido

### Prerrequisitos
- Node.js 24 o superior
- pnpm 12 (también puedes usar npm, yarn o bun)

### Instalación

1. Clona el repositorio:
```bash
git clone https://github.com/PaoloESAN/esanhorarios.git
cd esanhorarios
```

2. Instala las dependencias:
```bash
npm install
# o
yarn install
# o
pnpm install
```

3. Ejecuta el servidor de desarrollo:
```bash
npm run dev
# o
yarn dev
# o
pnpm dev
# o
bun dev
```

4. Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Rutas y prerenderizado

La aplicación conserva las 38 URLs existentes y añade `/internacional/malla` para que el enlace de malla internacional no termine en un 404. En total hay 39 URLs: `/`, `/internacional`, `/internacional/malla` y las páginas `/{carrera}` y `/{carrera}/malla` de las 18 carreras. `vite.config.ts` genera el prerenderizado de todas ellas a partir del registro de `src/data/index.ts`. Las carreras desconocidas devuelven un 404 real.

## Despliegue en AWS Amplify

Esta aplicación usa el servicio **AWS Amplify (`amplifygen3`)**, cuyo archivo de configuración es `amplify.jsonc`. Nitro genera el servidor Node y los estáticos en `.output`; después, `@aws-amplifygen3/adapter-nodejs` empaqueta el artefacto en `.output/.amplify`. El preset `aws_amplify` de Nitro y el directorio `.amplify-hosting` pertenecen al formato de Amplify Hosting y no se usan aquí.

Para generar y ejecutar la aplicación localmente:

```bash
pnpm build
pnpm start
```

Para consultar el estado del servicio y los logs del despliegue activo:

```bash
aws amplifygen3 env get --app esanhorarios --env production --region us-east-2
aws amplifygen3 logs get --app esanhorarios --env production --log-type deployment --active
```

## Tecnologías Utilizadas

- **[TanStack Start](https://tanstack.com/start/)** - Framework full-stack de React con TanStack Router, Vite y Nitro
- **[React 19.2](https://react.dev/)** - Biblioteca de interfaz de usuario
- **[HeroUI 3.2.9](https://heroui.com/)** - Biblioteca de componentes UI moderna
- **[Tailwind CSS 4](https://tailwindcss.com/)** - Framework de CSS utility-first
- **[Framer Motion](https://www.framer.com/motion/)** - Biblioteca de animaciones
- **[Lucide React](https://lucide.dev/)** - Biblioteca de íconos SVG
- **[XLSX](https://sheetjs.com/)** - Procesamiento de archivos Excel
- **[html2canvas-pro 2.6.6](https://github.com/yorickshan/html2canvas-pro)** - Exportación de DOM a imagen
- **[Vitest](https://vitest.dev/)** - Framework de pruebas

## Tests

Para corroborar que los cursos y los horarios se configuren correctamente, hay tests automatizados disponibles:

1. Abre la carpeta `tests/excel/` en la raíz del proyecto
2. Coloca tu archivo Excel (`.xlsx` o `.xls`) con los horarios a probar dentro de esa carpeta de test
3. Ejecuta los tests usando Vitest:

```bash
npm run test
```
o si usas yarn/pnpm/bun:
```bash
yarn test
```

También puedes ejecutar un test individual para un curso específico:

```bash
npm run test:horario -- run
```
o si usas yarn/pnpm/bun:
```bash
yarn test:horario run
```

## Sistema de Notificaciones (Web Push)

El proyecto tiene dos partes para las notificaciones: el **frontend** (TanStack Start, desplegado en AWS Amplify mediante Nitro) y un **servidor independiente** (Bun + Elysia, desplegado en Railway) ubicado en `notificaciones/`.

### Flujo
1. El usuario pulsa "Notifícame" en la landing.
2. El frontend pide permiso, registra el service worker (`public/sw.js`) y se suscribe al push usando la clave VAPID pública que obtiene del servidor (`GET /vapid-public-key`).
3. La suscripción se registra en el servidor (`POST /subscribe`).
4. El servidor hace polling cada 5 minutos al panel de la universidad (`TARGET_URL`) buscando archivos `.xlsx` nuevos y notifica a todos los suscriptores vía Web Push.

### Variables de entorno — Servidor (Railway)
Deploy del servicio `notificaciones/` con Bun (`bun install && bun run start`).

| Variable | Descripción |
| --- | --- |
| `VAPID_PUBLIC_KEY` | Clave pública VAPID (se comparte con el frontend para suscribirse) |
| `VAPID_PRIVATE_KEY` | Clave privada VAPID (secreta) |
| `VAPID_SUBJECT` | Opcional. `mailto:...` usado en el VAPID (por defecto `mailto:admin@esanhorarios.com`) |
| `TARGET_URL` | URL del panel de la universidad donde se publican los `.xlsx` |
| `SESSION_COOKIE` | Cookie de sesión para autenticarse en `TARGET_URL` |
| `DATA_FILE` | Opcional. Ruta del JSON de persistencia. Para que sobreviva entre deploys, monta un **Volume** de Railway y apunta aquí (ej. `/data/notificaciones.json`) |
| `PORT` | Lo asigna Railway automáticamente |

### Variables de entorno — Frontend (Vercel)

| Variable | Descripción |
| --- | --- |
| `NEXT_PUBLIC_NOTIFICACIONES_URL` | URL pública del servidor de Railway (sin barra final), ej. `https://notificaciones.up.railway.app`. Vite expone este prefijo público de forma explícita en `vite.config.ts` para conservar la configuración existente. |

### Generar llaves VAPID
Si necesitas generar un par nuevo:
```bash
cd notificaciones
bun -e "const w = require('web-push'); console.log(JSON.stringify(w.generateVAPIDKeys(), null, 2))"
```

### Endpoints del servidor
- `GET /health` → estado del servidor
- `GET /check` → ejecuta el scraper al instante y devuelve `{ allFiles, newFiles }` (los `.xlsx` encontrados en la página)
- `GET /vapid-public-key` → `{ publicKey }`
- `POST /subscribe` → registra una suscripción push `{ endpoint, keys: { p256dh, auth } }`
- `POST /unsubscribe` → elimina una suscripción `{ endpoint }`

### Créditos de iconos
favicon, icono y badge: <a href="https://www.flaticon.es/iconos-gratis/calendario" title="calendario iconos">Calendario iconos creados por Magnific - Flaticon</a>

## Comandos Disponibles

```bash
pnpm dev            # Servidor de desarrollo en http://localhost:3000
pnpm build          # Build de producción, prerender de 39 páginas y typecheck
pnpm start          # Servidor Nitro de producción (.output/server/index.mjs)
pnpm lint           # ESLint sin errores ni advertencias
pnpm typecheck      # Verificación de TypeScript
pnpm test --run     # Tests unitarios con Vitest
pnpm test:horario run # Tests de horario y parser de Excel
pnpm test:e2e       # Tests E2E contra el servidor de desarrollo
pnpm test:e2e:prod  # Build y tests E2E contra la salida de producción
```

Las pruebas E2E cubren las 39 URLs, metadatos, 404, navegación, persistencia de malla, service worker y exportación de imagen en escritorio y móvil. Las pruebas de `tests/cursos/` necesitan un Excel actualizado en `tests/excel/`; con un archivo que no incluya todos los cursos esperados, sus aserciones de cobertura fallarán independientemente del framework.

## Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Haz fork del proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## Autor

**Paolo** - [PaoloESAN](https://github.com/PaoloESAN)

