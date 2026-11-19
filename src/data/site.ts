import { OFFICIAL_URL } from "./plans";

export const site = {
  name: "Apphouse",
  concept: "Tu propio canal de pedidos, con tu marca",
  officialUrl: OFFICIAL_URL,
  prototypeNotice:
    "Prototipo independiente de demostración. No es la página oficial de Apphouse, no procesa pagos ni recopila datos. Marcas de ejemplo, pedidos, cifras e imágenes son ilustrativos.",
};

export const navLinks = [
  { id: "establecimientos", label: "¿Qué incluye?" },
  { id: "como-funciona", label: "Las 4 herramientas" },
  { id: "beneficios", label: "Pilares" },
  { id: "datos", label: "Estadísticas" },
  { id: "planes", label: "Planes y precios" },
  { id: "preguntas", label: "Preguntas frecuentes" },
] as const;

export const footerLinks = [
  { id: "inicio", label: "Inicio" },
  { id: "establecimientos", label: "Tu marca y giros" },
  { id: "como-funciona", label: "Cómo funciona y herramientas" },
  { id: "beneficios", label: "Los cuatro pilares" },
  { id: "datos", label: "Información que aporta valor" },
  { id: "planes", label: "Paquetes y precios" },
  { id: "activacion", label: "Activación del servicio" },
  { id: "preguntas", label: "Preguntas frecuentes" },
] as const;
