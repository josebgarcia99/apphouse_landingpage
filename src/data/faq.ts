/**
 * PREGUNTAS FRECUENTES
 */

export type FaqItem = { id: string; question: string; answer: string[] };

export const faq: FaqItem[] = [
  {
    id: "incluye",
    question: "¿Qué es Apphouse y qué incluye para mi establecimiento?",
    answer: [
      "Apphouse es un servicio tecnológico por licenciamiento de pago mensual que incluye cuatro herramientas conectadas: una aplicación para consumidores finales con la marca de tu establecimiento, una aplicación para repartidores, un panel web y una aplicación de gestión para el establecimiento.",
      "También incluye acceso a estadísticas y datos de la operación según el rol de cada colaborador, así como orientación y soporte tecnológico.",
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
    question: "¿Apphouse cobra comisiones por venta?",
    answer: [
      "No hay comisiones de intermediación por venta. Los pedidos realizados directamente en la aplicación de tu establecimiento no pasan por plataformas de reparto de terceros ni generan sus comisiones.",
      "Tu establecimiento únicamente paga el licenciamiento mensual del paquete elegido y, en caso de rebasar los envíos incluidos en el mes, la tarifa fija por envío adicional correspondiente a tu paquete.",
    ],
  },
  {
    id: "excedente",
    question: "¿Qué sucede cuando supero los envíos incluidos y cuál es el tope mensual?",
    answer: [
      "Si superas los envíos incluidos al mes (100 en Micro, 350 en Pyme o 1,100 en Multi), se suma una tarifa fija con IVA incluido por cada envío adicional: $7.50 MXN en Micro, $2.50 MXN en Pyme y $2.00 MXN en Multi.",
      "El paquete Micro tiene un tope de 200 envíos al mes (si tu operación supera ese volumen, puedes escalar al paquete Pyme). Los paquetes Pyme y Multi no tienen tope de envíos al mes.",
    ],
  },
  {
    id: "tiempo",
    question: "¿Cuánto tiempo tarda en estar lista mi aplicación?",
    answer: [
      "Después de contratar tu plan y configurar la identidad visual y catálogo de tu negocio, la publicación puede tomar hasta 30 días, sujeto a los tiempos de revisión de App Store y Google Play.",
    ],
  },
  {
    id: "sucursales",
    question: "¿Puedo administrar varias sucursales y controlar qué ve mi equipo?",
    answer: [
      "Sí. Cada colaborador o tomador de decisiones accede únicamente a las funciones e información que corresponden a su rol (por ejemplo, Propietario, Gerente o Mostrador). Además, el paquete Multi permite administrar dos o más sucursales y consultar reportes por sucursal.",
    ],
  },
  {
    id: "demo",
    question: "¿Cómo puedo probar cómo funciona Apphouse?",
    answer: [
      "En esta misma página puedes interactuar en vivo con los selectores de giros, el simulador sincronizado de las cuatro herramientas y el tablero de estadísticas, o hacer clic en «Probar demostración» en la barra superior para recorrer un pedido completo paso a paso.",
    ],
  },
];
