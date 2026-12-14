/**
 * PAQUETE Y PRECIO — ESQUEMA ÚNICO PONTE AL PEDO
 */

export const PRICING_REFERENCE_DATE = "diciembre de 2026";
export const OFFICIAL_URL = "#planes";

export const SINGLE_PACKAGE = {
  includes: [
    "App para tus clientes con el nombre, logo y colores de tu negocio.",
    "Panel de control en compu y app en tu cel para recibir pedidos y llevar las cuentas (Android y iPhone).",
    "App para tus repartidores con mapa, ruta y aviso directo al cliente.",
    "Reporte de ventas y cuentas claras para saber qué productos vuelan.",
  ],
  concepts: [
    {
      label: "Anualidad",
      detail: "Para subir tu app a Google Play y App Store (no se cobra si ya tienes cuentas propias).",
      amount: "$2,500",
      suffix: "+ I.V.A.",
    },
    {
      label: "Mensualidad",
      detail: "Renta fija por marca (entran todas tus sucursales sin cobrarte extra).",
      amount: "$400",
      suffix: "+ I.V.A.",
    },
    {
      label: "Cada pedido",
      detail: "10 centavos de dólar por pedido entregado, convertidos al tipo de cambio del día (0% comisión sobre lo que vendas).",
      amount: "$0.10 USD",
      suffix: "+ I.V.A.",
    },
  ],
} as const;
