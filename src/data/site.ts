import { OFFICIAL_URL } from "./plans";

export const site = {
  name: "Ponte al Pedo",
  slogan: "Lánzate desde la tercera cuerda con tu app, sin comisiones gandallas.",
  concept: "Sube tu negocio al ring con tu propia app de pedidos",
  officialUrl: OFFICIAL_URL,
  prototypeNotice:
    "Los nombres de negocios, menús, pedidos y direcciones de los simuladores son ejemplos ficticios para que veas cómo se luce tu marca.",
};

export const navLinks = [
  { id: "establecimientos", label: "¿Qué te llevas?" },
  { id: "como-funciona", label: "¿Cómo jala?" },
  { id: "beneficios", label: "Las 4 llaves" },
  { id: "planes", label: "Cuánto sale" },
  { id: "activacion", label: "Cómo arrancas" },
  { id: "preguntas", label: "Dudas" },
] as const;

export const footerLinks = [
  { id: "inicio", label: "Inicio" },
  { id: "establecimientos", label: "¿Qué te llevas y giros?" },
  { id: "como-funciona", label: "¿Cómo jala el sistema?" },
  { id: "beneficios", label: "Las cuatro llaves" },
  { id: "planes", label: "Paquete y precio" },
  { id: "activacion", label: "Cómo arrancas" },
  { id: "preguntas", label: "Dudas frecuentes" },
] as const;
