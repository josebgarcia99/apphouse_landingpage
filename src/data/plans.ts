/**
 * PAQUETES Y PRECIOS — VALORES CONFORME AL DOCUMENTO DE APPHOUSE
 */

export type PlanId = "micro" | "pyme" | "multisucursal";

export type Plan = {
  id: PlanId;
  name: string;
  badge?: string;
  audience: string;
  /** Licenciamiento mensual en MXN, IVA incluido. */
  monthly: number;
  branches: string;
  /** Envíos / pedidos incluidos al mes. */
  includedOrders: number;
  /** Tarifa por envío / pedido adicional en MXN, IVA incluido. */
  extraOrderFee: number;
  /** Tope de envíos al mes según tabla oficial. */
  monthlyCap: string;
  features: string[];
};

export const PRICING_REFERENCE_DATE = "15 de noviembre de 2026";
export const OFFICIAL_URL = "https://apphouse.tupide.mx/";

export const plans: Plan[] = [
  {
    id: "micro",
    name: "Micro",
    audience: "Para negocios con una sucursal que inician su canal propio.",
    monthly: 4000,
    branches: "Micro · 1 sucursal",
    includedOrders: 100,
    extraOrderFee: 7.5,
    monthlyCap: "200 envíos al mes",
    features: [
      "App personalizada 100% con la marca y logos de tu negocio (1 sucursal)",
      "App para repartidores, panel web y app de gestión del establecimiento",
      "Reportes, estadísticas por rol y soporte tecnológico",
    ],
  },
  {
    id: "pyme",
    name: "Pyme",
    badge: "Más elegido",
    audience: "Para una sucursal con mayor volumen de envíos y sin tope mensual.",
    monthly: 7650,
    branches: "Pyme · 1 sucursal",
    includedOrders: 350,
    extraOrderFee: 2.5,
    monthlyCap: "Sin tope mensual",
    features: [
      "App personalizada 100% con la marca y logos de tu negocio (1 sucursal)",
      "App para repartidores, panel web y app de gestión del establecimiento",
      "Menor tarifa por envío adicional ($2.50 MXN IVA incluido) y sin tope",
    ],
  },
  {
    id: "multisucursal",
    name: "Multi",
    audience: "Para establecimientos con dos o más sucursales y planeación de expansión.",
    monthly: 13500,
    branches: "Multi · 2 o más sucursales",
    includedOrders: 1100,
    extraOrderFee: 2.0,
    monthlyCap: "Sin tope mensual",
    features: [
      "App personalizada con tu marca para 2 o más sucursales",
      "Administración, control de operación y estadísticas por sucursal",
      "Tarifa preferencial por envío adicional ($2.00 MXN IVA incluido) y sin tope",
    ],
  },
];

export const planById = (id: PlanId): Plan => plans.find((plan) => plan.id === id) ?? plans[0];

export type Estimate = {
  extraOrders: number;
  extraCost: number;
  total: number;
};

export function estimateMonthly(plan: Plan, orders: number): Estimate {
  const safeOrders = Number.isFinite(orders) ? Math.max(0, Math.floor(orders)) : 0;
  const extraOrders = Math.max(0, safeOrders - plan.includedOrders);
  const extraCost = extraOrders * plan.extraOrderFee;
  return { extraOrders, extraCost, total: plan.monthly + extraCost };
}
