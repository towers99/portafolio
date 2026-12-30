/**
 * Datos personales. Deja una cadena vacía en lo que todavía no tengas:
 * la página muestra ese botón como no disponible en lugar de un enlace roto.
 */
export const personal = {
  name: 'Jeison Torres',
  /** Ejemplo: 'hola@midominio.com' */
  email: 'jeisonvillamizar105@gmail.com',
  /**
   * Clave de Web3Forms (https://web3forms.com). Es pública por diseño. Con ella el formulario envía
   * los mensajes desde la página; vacía, los abre en la aplicación de correo del visitante.
   */
  formKey: '',
  github: 'https://github.com/towers99',
  /** Ejemplo: 'https://www.linkedin.com/in/tu-usuario' */
  linkedin: 'https://www.linkedin.com/in/jeisonvillamizar/',
  /** Con indicativo de país y solo dígitos. Ejemplo para Colombia: '573001234567' */
  whatsapp: '573228280616',
  /** Un CV por idioma: el botón descarga el del idioma elegido en la página. Copia los PDF en `public/`. */
  cv: {
    es: '/CV_Jeison_Torres_QA.pdf',
    en: '/CV_Jeison_Torres_QA_EN.pdf',
  },
};
