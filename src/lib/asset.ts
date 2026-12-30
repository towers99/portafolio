/** Convierte una ruta de `public/` ("/cv.pdf") en una que funciona también dentro de una subcarpeta. No toca las URL completas. */
export function asset(path: string): string {
  return path.startsWith('/') ? import.meta.env.BASE_URL + path.slice(1) : path;
}
