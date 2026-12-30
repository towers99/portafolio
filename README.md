# Portafolio de Jeison Torres

React, TypeScript, Vite, Tailwind CSS y Motion. Dos temas, dos idiomas y un cuervo pixel art que vive en la página.

## Ejecutar

Necesitas Node.js 20.19 o superior (o 22.12 en adelante).

```bash
npm install
npm run dev
```

`npm run build` revisa los tipos y genera la versión de producción en `dist/`. `npm run preview` la sirve en local.

## Publicar

El sitio se publica gratis con GitHub Pages desde el repositorio `towers99/portafolio`: el código está en la rama `main` y la versión compilada (`dist/`) en la rama `gh-pages`. Para actualizarlo, ejecuta `npm run build` y sube el contenido de `dist/` a `gh-pages`.

## Poner tus datos

| Qué | Dónde |
| --- | --- |
| Correo, GitHub, LinkedIn, WhatsApp y CV | `src/data/personal.ts` |
| Proyectos (tecnologías, estado, repositorio, demo) | `src/data/projects.ts` |
| Experiencia, prácticas y formación | `src/data/experience.ts` |
| Tecnologías | `src/data/skills.ts` |
| Todos los textos | `src/locales/es.json` y `src/locales/en.json` |

Un enlace vacío (`''`) se muestra como no disponible. El CV tiene un PDF por idioma: copia ambos en `public/` y escribe sus rutas en `cv.es` y `cv.en`. El botón descarga el del idioma elegido en la página.

El formulario de contacto envía los mensajes desde la página con [Web3Forms](https://web3forms.com): crea una clave gratis con tu correo y escríbela en `formKey`. Sin clave, abre el mensaje en la aplicación de correo del visitante con la dirección de `email`.

### Reemplazar un proyecto de demostración

1. En `src/data/projects.ts`, cambia `isDemo` a `false`, ajusta `status` (`concept`, `inProgress` o `finished`) y completa `repoUrl` y `demoUrl`.
2. Edita su nombre, descripción y características en los dos archivos de `src/locales/`.
3. Si tienes una captura, guárdala en `public/projects/` y añade `image: '/projects/archivo.webp'`.

## El cuervo

- `src/assets/raven/sprites.ts`: el dibujo, por capas de píxeles.
- `src/components/raven/machine.ts`: la máquina de estados.
- `src/components/raven/RavenEngine.ts`: a dónde va, cuándo vuela, descansa y habla.
- `src/components/raven/poses.ts`: la animación de cada estado.

Para que pueda posarse en un elemento nuevo, añádele `data-perch="projects"` (el id de la sección) y, si quieres, `data-perch-x="0.8 0.5"` con las posiciones a lo ancho.

Los visitantes pueden ocultarlo o reducir las animaciones desde el botón de ajustes de la barra. También se respeta `prefers-reduced-motion`.

## Licencias

El cuervo, el escritorio, el paisaje y las ilustraciones son originales de este proyecto. Los logotipos provienen de Simple Icons (CC0), la taza de Java de Devicon (MIT), los iconos de Lucide (ISC) y las tipografías Jacquard 24, Jersey 15 y Atkinson Hyperlegible Next usan la SIL Open Font License.
