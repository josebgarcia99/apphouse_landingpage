/**
 * PAQUETE Y PRECIO — ESQUEMA ÚNICO (PRESENTACIÓN APPHOUSE 2026-11-25)
 */

export const PRICING_REFERENCE_DATE = "25 de noviembre de 2026";
export const OFFICIAL_URL = "https://apphouse.tupide.mx/";

export const SINGLE_PACKAGE = {
  includes: [
    "App para clientes, con la marca del establecimiento.",
    "Panel web y app móvil de gestión (Android e iOS).",
    "App para repartidores.",
    "Estadísticas e indicadores para tomar decisiones.",
  ],
  concepts: [
    { label: "Anualidad", amount: "$2,500", suffix: "+ I.V.A." },
    { label: "Mensualidad", amount: "$400", suffix: "+ I.V.A." },
    { label: "Cada pedido", amount: "$2", suffix: "+ I.V.A." },
  ],
} as const;
