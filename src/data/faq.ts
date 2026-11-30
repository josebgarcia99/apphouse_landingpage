/**
 * PREGUNTAS FRECUENTES
 */

export type FaqItem = { id: string; question: string; answer: string[] };

export const faq: FaqItem[] = [
  {
    id: "incluye",
    question: "¿Qué es Apphouse y qué incluye para mi establecimiento?",
    answer: [
      "Apphouse es un servicio tecnológico bajo un solo paquete que incluye el ecosistema completo: una aplicación para clientes con la marca de tu establecimiento, panel web y aplicación móvil de gestión (Android e iOS), y una aplicación para repartidores.",
      "También incluye estadísticas e indicadores de la operación según el rol de cada colaborador, así como orientación y soporte tecnológico.",
    ],
  },
  {
    id: "identidad",
    question: "¿Mi aplicación tendrá el nombre y los colores de mi establecimiento?",
    answer: [
      "Sí. La aplicación para consumidores finales lleva el logotipo, nombre comercial y colores de tu establecimiento, funcionando como el canal propio y exclusivo de tu marca.",
    ],
  },
  {
    id: "entregas",
    question: "¿Quién realiza las entregas y cómo se comunican con el cliente?",
    answer: [
      "Tu establecimiento contrata Apphouse y organiza sus propias entregas. Apphouse proporciona la tecnología, pero no suministra repartidores ni realiza el reparto físico.",
      "Durante el envío, tanto la aplicación para consumidores finales como la aplicación para repartidores permiten dar seguimiento al pedido en tiempo real y mantener comunicación directa entre el repartidor y el cliente.",
    ],
  },
  {
    id: "comisiones",
    question: "¿Cuánto cuesta Apphouse y hay comisiones por venta?",
    answer: [
      "No hay comisiones de intermediación por venta. El servicio funciona como un solo paquete con tres conceptos: anualidad de $2,500 + I.V.A., mensualidad de $400 + I.V.A. y $2 + I.V.A. por cada pedido.",
      "Si el cliente paga dentro de la aplicación con tarjeta de débito o crédito, aplica una comisión de 6% sobre lo cobrado (I.V.A. incluido) por administración de fondos. El dominio web tiene un precio sujeto a disponibilidad.",
    ],
  },
  {
    id: "volumen",
    question: "¿Existe un límite o tope mensual de pedidos?",
    answer: [
      "No existen paquetes divididos ni topes mensuales de pedidos. Es el mismo precio base para cada establecimiento y lo único que varía mes a mes es tu volumen de pedidos ($2 + I.V.A. por pedido).",
    ],
  },
  {
    id: "tiempo",
    question: "¿Cuánto tiempo tarda en estar lista mi aplicación?",
    answer: [
      "Después de contratar el servicio y configurar la identidad visual y el catálogo de tu negocio, la publicación puede tomar hasta 30 días, sujeto a los tiempos de revisión de App Store y Google Play.",
    ],
  },
  {
    id: "sucursales",
    question: "¿Puedo controlar a qué funciones e información accede mi equipo?",
    answer: [
      "Sí. Cada colaborador o tomador de decisiones accede únicamente a las funciones e información que corresponden a su rol definido (por ejemplo, Propietario, Gerente o Mostrador), manteniendo el control ordenado del establecimiento.",
    ],
  },
  {
    id: "demo",
    question: "¿Cómo puedo probar cómo funciona Apphouse?",
    answer: [
      "En esta misma página puedes interactuar en vivo con los selectores de giros y el simulador conectado de las herramientas en «¿Cómo funciona?», o hacer clic en «Probar la demo» en la barra superior.",
    ],
  },
];
