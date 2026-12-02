export interface BlogLink {
  label: string;
  href: string;
}

export interface BlogArticle {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  reviewedOn?: string;
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
  links: BlogLink[];
  sources?: BlogLink[];
}

export const blogArticles: BlogArticle[] = [
  {
    slug: 'klassia-vs-pcefact-peru-academias',
    title: 'Klassia vs. PCEFACT PERU para academias virtuales',
    description: 'Compara cómo se organizan los grupos, las clases en línea, los cobros y los comprobantes en Klassia y Sistema Educativo Integral de PCEFACT PERU.',
    publishedAt: '2026-12-02T09:00:00-05:00',
    reviewedOn: '2026-12-01',
    sections: [
      {
        heading: 'Qué flujo necesitas cubrir',
        paragraphs: [
          'Si tu academia abre ciclos y turnos con horarios, asistencia y tareas, revisa cómo pasa la información de matrícula a coordinación, al docente y al alumno. Klassia organiza ese trabajo por grupo y ofrece un subdominio institucional.',
          'PCEFACT PERU presenta Sistema Educativo Integral para academias y centros que venden cursos en línea. Su ficha destaca aulas virtuales, gestión de alumnos y cobros. Prueba una compra y el acceso al curso con una cuenta de alumno si ese es tu flujo principal.'
        ]
      },
      {
        heading: 'Cotiza la operación completa',
        paragraphs: [
          'Klassia publica sus mensualidades con IGV y limita cada plan por alumnos activos y almacenamiento. La importación masiva y los exámenes virtuales se incluyen desde Básico. Los cobros automáticos por Mercado Pago y la facturación electrónica se cotizan como complementos.',
          'PCEFACT PERU anuncia renta desde S/99 al mes y compra del código desde S/999. Pide una cotización que especifique los impuestos, el soporte, la capacidad y los módulos incluidos en la modalidad elegida. Confirma el alcance de la facturación electrónica y el costo por comprobantes adicionales en cada oferta.'
        ]
      },
      {
        heading: 'Qué pedir durante la demo',
        paragraphs: [
          'Plantea el mismo caso a ambos equipos. Inscribe un alumno, cámbialo de turno, publica una tarea y revisa su acceso desde el celular. Si vendes cursos individuales, simula también la compra y pide ver cómo se habilita el acceso. Si emites comprobantes, añade una boleta de prueba y una consulta de estado.'
        ]
      }
    ],
    links: [
      { label: 'Ver los planes de Klassia', href: '/planes/' },
      { label: 'Ver cómo organiza ciclos Klassia', href: '/para-academias/' }
    ],
    sources: [
      { label: 'PCEFACT PERU · Sistema Educativo Integral', href: 'https://pcefactperu.com/solucion/plataforma-virtual-para-academias-en-peru-sistema-educativo-integral' },
      { label: 'Klassia · Planes y precios', href: '/planes/' }
    ]
  },
  {
    slug: 'klassia-vs-batuta-academias-musica',
    title: 'Klassia vs. Batuta para academias de música',
    description: 'Evalúa ambas opciones con un taller musical por grupos y una clase individual. Revisa horarios, tareas, asistencia, reservas y cobros.',
    publishedAt: '2026-12-02T09:00:00-05:00',
    reviewedOn: '2026-12-01',
    sections: [
      {
        heading: 'Si enseñas con clases individuales',
        paragraphs: [
          'Batuta describe paquetes de clases con vencimiento, reservas y reprogramación por el alumno. Su página para música también muestra tareas con archivos de audio y una biblioteca de ejercicios. Prueba una reprogramación y una renovación de paquete con tu horario real.'
        ]
      },
      {
        heading: 'Si coordinas talleres, cursos y grupos',
        paragraphs: [
          'Klassia permite organizar talleres en cursos y grupos, asignar su horario y registrar asistencia. El docente puede publicar materiales o tareas y el alumno puede ver entregas y notas desde el celular. Enfoca la demo en un taller que conserve el mismo grupo durante varias semanas.',
          'Para comparar el costo, usa el número real de alumnos activos, docentes y comprobantes. Batuta publica un tramo gratuito para hasta 33 alumnos activos y un profesor, con ampliaciones de pago. En Klassia elige por alumnos activos y confirma qué complementos de cobranza o facturación necesitas.'
        ]
      },
      {
        heading: 'Haz dos pruebas con el mismo horario',
        paragraphs: [
          'Primero prueba una clase de guitarra que el alumno necesita reprogramar. Luego prueba un taller grupal donde el docente toma asistencia, deja una tarea y coordinación quiere revisar las faltas. Anota quién tuvo que intervenir y qué información pudo consultar cada persona.'
        ]
      }
    ],
    links: [
      { label: 'Explorar horarios y asistencia en Klassia', href: '/plataforma/horarios-y-asistencia/' },
      { label: 'Ver los planes de Klassia', href: '/planes/' }
    ],
    sources: [
      { label: 'Batuta · Software para academias de música', href: 'https://batuta.lat/academias-de-musica' },
      { label: 'Klassia · Planes y precios', href: '/planes/' }
    ]
  },
  {
    slug: 'pasar-clases-a-virtual-por-lluvias',
    title: 'Cómo pasar las clases a virtual si se suspenden por lluvias',
    description: 'Prepara un esquema para que un colegio o academia publique su horario, deje tareas accesibles desde el celular y retome el seguimiento.',
    publishedAt: '2026-12-03T09:00:00-05:00',
    sections: [
      {
        heading: 'Antes del cierre, prueba con un grupo',
        paragraphs: [
          'Elige un canal oficial para avisos y acuerda quién actualiza el horario. Pide a una persona que ingrese como alumno desde un celular, encuentre un material y entregue un ejercicio. Corrige accesos y deja una forma de recuperar la cuenta antes de que el equipo la necesite.'
        ]
      },
      {
        heading: 'El primer día, publica una actividad con plazo',
        paragraphs: [
          'Comparte el horario, el material y la consigna. Si habrá videollamada, comunica la hora y el enlace de reuniones por el canal oficial. Ofrece una actividad asincrónica con plazo suficiente para quien solo pueda conectarse en otro momento.',
          'Ejemplo para una clase de 40 minutos: una separata breve, dos ejercicios y un lugar para entregar. Indica al inicio cuánto debe avanzar el estudiante y el canal para avisar si tiene problemas de conexión.'
        ]
      },
      {
        heading: 'Al cierre, comprueba quién necesita seguimiento',
        paragraphs: [
          'Separa la asistencia a una sesión de la entrega posterior. Revisa ambos datos con coordinación antes de contactar a una familia o registrar una inasistencia. En Klassia puedes consultar horario y asistencia, publicar materiales y revisar entregas por grupo.'
        ]
      }
    ],
    links: [
      { label: 'Ver el aula virtual de Klassia', href: '/plataforma/contenido-y-tareas/' },
      { label: 'Explorar Klassia para colegios', href: '/para-colegios/' }
    ]
  },
  {
    slug: 'registro-pagos-academias-yape-plin',
    title: 'Cómo registrar pagos por Yape y Plin en una academia',
    description: 'Guía para conciliar los pagos de estudiantes con las cuotas, detectar duplicados y distinguir el registro del pago de la emisión de comprobantes.',
    publishedAt: '2026-12-03T09:00:00-05:00',
    sections: [
      {
        heading: 'Relaciona cada movimiento con una cuota',
        paragraphs: [
          'Define una cuenta receptora para tu institución y acuerda qué datos usar para identificar la cuota. Verifica el abono en la cuenta. Registra alumno, ciclo, cuota, monto, fecha y referencia de operación para que otra persona pueda revisar el mismo movimiento.'
        ]
      },
      {
        heading: 'Revisa abonos parciales y duplicados',
        paragraphs: [
          'Si la cuota es de S/120 y el abono confirmado es de S/80, registra el abono y conserva S/40 como saldo pendiente. Si llega otra captura de ese pago por WhatsApp, revisa la referencia y el movimiento de la cuenta antes de registrarlo de nuevo.',
          'En el cierre, revisa pagos sin identificar, diferencias de monto y cuotas vencidas. Limita el acceso a esta información a las personas que gestionan la cobranza.'
        ]
      },
      {
        heading: 'Verifica el alcance de cada servicio',
        paragraphs: [
          'Klassia incluye registro manual de pagos y deudas en el Plan Inicial. El servicio Plus de cobros recurrentes usa Mercado Pago. Si tu proceso depende de la conciliación automática con Yape o Plin, confirma el alcance en la demo.',
          'La emisión de boletas y facturas electrónicas se ofrece por separado. Cuenta cuántos comprobantes emites al mes y revisa el límite del complemento que vas a contratar.'
        ]
      }
    ],
    links: [
      { label: 'Consultar cobranza y facturación en Klassia', href: '/planes/#plus' },
      { label: 'Leer la guía para elegir software educativo', href: '/recursos/elegir-software-educativo-peru/' }
    ]
  }
];

export const blogPath = (slug: string) => `/blog/${slug}/`;

export function publishedArticles(now: Date) {
  return blogArticles
    .filter((article) => Date.parse(article.publishedAt) <= now.getTime())
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

export function publicationCacheSeconds(now: Date) {
  const week = 7 * 24 * 60 * 60;
  return blogArticles.reduce((ttl, article) => {
    const remaining = Date.parse(article.publishedAt) - now.getTime();
    return remaining > 0 ? Math.min(ttl, Math.floor(remaining / 1000)) : ttl;
  }, week);
}
