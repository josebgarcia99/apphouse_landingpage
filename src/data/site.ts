import { OFFICIAL_URL } from "./plans";

export const site = {
  name: "Apphouse",
  concept: "Tu propio canal de pedidos, con tu marca",
  officialUrl: OFFICIAL_URL,
  prototypeNotice:
    "Las marcas de comercios, menús, pedidos y direcciones mostrados en los simuladores interactivos son ejemplos ilustrativos.",
};

export const navLinks = [
  { id: "establecimientos", label: "¿Qué incluye?" },
  { id: "como-funciona", label: "¿Cómo funciona?" },
  { id: "beneficios", label: "Pilares" },
  { id: "planes", label: "Paquete y precio" },
  { id: "preguntas", label: "Preguntas frecuentes" },
] as const;

export const footerLinks = [
  { id: "inicio", label: "Inicio" },
  { id: "establecimientos", label: "Tu marca y giros" },
  { id: "como-funciona", label: "Cómo funciona y herramientas" },
  { id: "beneficios", label: "Los cuatro pilares" },
  { id: "planes", label: "Paquete y precio" },
  { id: "activacion", label: "Activación del servicio" },
  { id: "preguntas", label: "Preguntas frecuentes" },
] as const;
