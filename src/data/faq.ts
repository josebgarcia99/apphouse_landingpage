/**
 * PREGUNTAS FRECUENTES · PONTE AL PEDO
 */

export type FaqItem = { id: string; question: string; answer: string[] };

export const faq: FaqItem[] = [
  {
    id: "incluye",
    question: "¿Qué es Ponte al Pedo y qué me incluye pa' mi negocio?",
    answer: [
      "Es tu propio sistema para vender a domicilio sin que las aplicaciones extranjeras te quiten tajada de tus ventas. En un solo paquete te llevas todo el equipo: la app para tus clientes con el nombre de tu negocio, tu panel de control en compu y app en celular para despachar pedidos (Android y iPhone), y la app para tus repartidores.",
      "Además trae reportes claros de cuánto vendes y respaldo de nuestro equipo por si te atoras al moverle.",
    ],
  },
  {
    id: "identidad",
    question: "¿De verdad la aplicación sale con el nombre y colores de mi changarro?",
    answer: [
      "¡Simón! Nada de aparecer revuelto junto a otros cien negocios que venden lo mismo que tú. Tu cliente baja TU propia app con tu logotipo, tu nombre y tus colores; tú eres el único estelar en la cartelera.",
    ],
  },
  {
    id: "entregas",
    question: "¿Quién lleva los pedidos? ¿Ustedes ponen a los repartidores?",
    answer: [
      "Tú mandas con tu propia gente. Ponte al Pedo te pone toda la tecnología, pero no pone repartidores ni hace los envíos físicos: tú despachas con tus propios muchachos en moto, bici o a pie.",
      "Con la app de repartidor y la app del cliente, ambos ven por dónde va el pedido en vivo, se mandan mensaje si hace falta y cierran la entrega con un código de 4 números para que no haya pierde.",
    ],
  },
  {
    id: "comisiones",
    question: "¿Cuánto cuesta en total y neta no me quitan comisión por venta?",
    answer: [
      "Cero comisión por vender: si vendes un pedido de $100 o uno de $1,500, toda esa venta es tuya. Solo son tres pagos claros: anualidad de $2,500 + I.V.A. (que te ahorras si ya tienes cuentas propias en Google Play y App Store), mensualidad de $400 + I.V.A. y $0.10 USD (10 centavos de dólar convertidos al tipo de cambio del día) + I.V.A. por cada pedido completado.",
      "Ojo: solo si tu cliente decide pagar con tarjeta dentro de la app, la pasarela bancaria cobra 6% (I.V.A. incluido) por procesar el cobro y mandarte tu lana. Si te pagan en efectivo al recibir, no pagas ese 6%. Si quieres dominio web propio, su costo depende de cuál esté libre.",
    ],
  },
  {
    id: "volumen",
    question: "¿Hay límite de pedidos al mes o me suben la renta si vendo mucho?",
    answer: [
      "¡Nombre, al contrario! No hay niveles tramposos ni topes mensuales. Pagas los mismos $400 + I.V.A. de renta mensual vendas 50 o vendas 5,000 pedidos; lo único que se suma son $0.10 USD (convertidos al tipo de cambio del día) + I.V.A. por cada pedido que sí entregues.",
    ],
  },
  {
    id: "tiempo",
    question: "¿Cuánto tiempo tarda en quedar lista mi app en las tiendas?",
    answer: [
      "En cuanto contratas y subes tu logo, colores y productos, nosotros armamos tu app y la mandamos a Google Play y App Store. Puede tardar hasta 30 días en aparecer publicada porque Google y Apple revisan cada aplicación antes de darle luz verde.",
    ],
  },
  {
    id: "sucursales",
    question: "¿Me cobran más si tengo varias sucursales o dos negocios diferentes?",
    answer: [
      "Por sucursales del mismo negocio NO pagas ni un peso extra de mensualidad: puedes tener 1, 5 o 50 sucursales de tu misma marca dentro de los mismos $400 + I.V.A. al mes.",
      "Solo si quieres registrar otra marca distinta bajo tu mismo nombre (por ejemplo, tienes una taquería y aparte una cafetería con otro nombre), agregas esa segunda marca por +$400 + I.V.A. al mes y aprovechas la misma cuenta anual.",
    ],
  },
  {
    id: "demo",
    question: "¿Cómo puedo calar cómo funciona antes de contratar?",
    answer: [
      "Aquí mismito en la página: muévele al celular en la sección «¿Qué te llevas?», pícale a «Siguiente paso» en «¿Cómo jala?» para simular un pedido completo hasta la entrega, o abre el botón «Calar la demo» arriba en el menú.",
    ],
  },
];
