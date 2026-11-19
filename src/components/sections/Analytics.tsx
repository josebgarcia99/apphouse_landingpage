"use client";

import { BarChart3, MousePointerClick, Table2, Users } from "lucide-react";
import { useMemo, useState, type CSSProperties } from "react";
import {
  AnimatedNumber,
  ChartCard,
  ColumnChart,
  HeatMap,
  RankedBars,
  StatusBar,
} from "@/components/dashboard/charts";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { branches, getAnalytics, periods, type BranchId, type PeriodId } from "@/data/analytics";
import { cn, formatInt, formatMXN } from "@/lib/utils";

/** Variables del tablero con los tonos corporativos azul/turquesa de Apphouse. */
const VIZ_VARS = {
  "--viz-surface": "#0f172a",
  "--viz-ink": "#f8fafc",
  "--viz-ink-2": "#cbd5e1",
  "--viz-muted": "#94a3b8",
  "--viz-grid": "#1e293b",
  "--viz-axis": "#334155",
  "--viz-series": "#2dd4bf",
  "--viz-good": "#2dd4bf",
  "--viz-warning": "#fbbf24",
  "--viz-critical": "#f87171",
} as CSSProperties;

const formatSales = (value: number) => formatMXN(Math.round(value));
const formatTicket = (value: number) => formatMXN(Math.round(value));

/**
 * Sección 5 (Fondo blanco plano):
 * Información que aporta valor (Sección 3 del PDF), incluyendo los 6 indicadores:
 * 1. Pedidos y sus estados
 * 2. Productos más vendidos
 * 3. Horas pico y días con más ventas
 * 4. Mapa de calor de consumidores finales
 * 5. Total de ventas y ticket promedio
 * 6. Base de datos de consumidores finales
 */
export function Analytics() {
  const [period, setPeriod] = useState<PeriodId>("30d");
  const [branch, setBranch] = useState<BranchId>("todas");
  const [view, setView] = useState<"chart" | "table">("chart");

  const data = useMemo(() => getAnalytics(period, branch), [period, branch]);
  const showTable = view === "table";
  const periodLabel = periods.find((item) => item.id === period)?.label ?? "";
  const branchLabel = branches.find((item) => item.id === branch)?.label ?? "";
  const peakHour = data.hours.reduce((best, item) => (item.value > best.value ? item : best), data.hours[0]);

  return (
    <section
      id="datos"
      aria-labelledby="datos-titulo"
      className="bg-section-plain relative border-b border-slate-200/80 text-[#0f172a]"
    >
      <div className="container-x py-20 sm:py-24 lg:py-28">
        <div className="flex flex-col items-center text-center">
          <SectionHeading
            id="datos-titulo"
            tone="light"
            align="center"
            eyebrow="Información que aporta valor"
            title="Estadísticas claras para supervisar tu operación y tomar decisiones."
            subtitle="Los propietarios y tomadores de decisiones consultan la información del establecimiento conforme a su rol y a los permisos asignados. Haz clic en los filtros para interactuar con el tablero."
          />
        </div>

        <Reveal delay={0.08}>
          <div
            className="mt-10 rounded-3xl border border-slate-200 bg-[#0b1120] p-4 text-white shadow-xl sm:p-6 lg:p-7"
            style={VIZ_VARS}
          >
            {/* ---------- Encabezado y controles interactivos ---------- */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-1 pb-4">
              <div>
                <p className="text-[1rem] font-semibold text-white">
                  Panel de Estadísticas{" "}
                  <span className="font-normal text-slate-400">· Brasa Norte (datos ilustrativos)</span>
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#2dd4bf]">
                  <MousePointerClick size={13} />
                  Cambia el periodo (7, 30 o 90 días), la sucursal o alterna entre gráficas y tablas
                </p>
              </div>
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-xs text-slate-300">
                6 indicadores clave incluidos
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-[#0f172a] p-2.5">
              <fieldset className="flex items-center gap-1.5">
                <legend className="sr-only">Periodo</legend>
                {periods.map((item) => {
                  const active = period === item.id;
                  return (
                    <label
                      key={item.id}
                      className={cn(
                        "cursor-pointer rounded-xl px-4 py-2 text-[0.82rem] font-semibold transition-all duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#2dd4bf]",
                        active
                          ? "brand-gradient-bg shimmer-surface text-white shadow-sm"
                          : "shimmer-subtle bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white",
                      )}
                    >
                      <input
                        type="radio"
                        name="periodo"
                        value={item.id}
                        checked={active}
                        onChange={() => setPeriod(item.id)}
                        className="sr-only"
                      />
                      {item.label}
                    </label>
                  );
                })}
              </fieldset>

              <span aria-hidden className="hidden h-6 w-px bg-white/10 sm:block" />

              <label className="flex items-center gap-2 text-[0.82rem] text-slate-300">
                <span className="font-medium">Sucursal:</span>
                <select
                  value={branch}
                  onChange={(event) => setBranch(event.target.value as BranchId)}
                  className="h-9 cursor-pointer rounded-xl border border-[#2dd4bf]/35 bg-[#1e293b] px-3.5 pr-8 text-[0.82rem] font-semibold text-white transition-colors hover:border-[#2dd4bf]"
                >
                  {branches.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>

              <div
                role="group"
                aria-label="Formato de los datos"
                className="ml-auto flex gap-1 rounded-xl border border-white/10 bg-[#0b1120] p-1"
              >
                {(
                  [
                    { id: "chart", label: "Gráficas", icon: BarChart3 },
                    { id: "table", label: "Tablas", icon: Table2 },
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={view === id}
                    onClick={() => setView(id)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[0.8rem] font-semibold transition-all duration-200",
                      view === id
                        ? "brand-gradient-bg text-white shadow-xs"
                        : "text-slate-400 hover:text-white",
                    )}
                  >
                    <Icon size={14} />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <p className="sr-only" role="status">
              Mostrando {periodLabel}, {branchLabel}.
            </p>

            {/* ---------- Fila superior: 1. Pedidos y estados | 5. Ventas y ticket | 6. Base de datos de consumidores ---------- */}
            <div className="mt-4 grid gap-3.5 lg:grid-cols-12">
              {/* 1. Pedidos y sus estados */}
              <section
                aria-label="Pedidos y sus estados"
                className="rounded-2xl bg-[var(--viz-surface)] p-5 ring-1 ring-inset ring-white/10 sm:p-6 lg:col-span-5"
              >
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#2dd4bf]">
                      01 · Pedidos y sus estados
                    </span>
                    <h3 className="mt-1 text-[0.95rem] font-semibold text-white">
                      Volumen de pedidos registrados
                    </h3>
                    <p className="mt-2 text-[3rem] font-bold leading-none tracking-[-0.03em] text-white sm:text-[3.4rem]">
                      <AnimatedNumber value={data.received} format={formatInt} />
                    </p>
                  </div>
                  <p className="pb-1 text-[0.78rem] text-[var(--viz-muted)]">
                    {periodLabel} · {branchLabel}
                  </p>
                </div>
                <div className="mt-5">
                  <StatusBar
                    completed={data.completed}
                    cancelled={data.cancelled}
                    rejected={data.rejected}
                  />
                </div>
              </section>

              {/* 5. Total de ventas y ticket promedio */}
              <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
                <StatTile
                  badge="05 · Ventas y ticket promedio"
                  label="Total de ventas registradas"
                  caption="Importe acumulado en pedidos completados"
                >
                  <AnimatedNumber value={data.sales} format={formatSales} />
                </StatTile>
                <StatTile
                  badge="05 · Importe promedio"
                  label="Ticket promedio por pedido"
                  caption="Promedio por pedido completado en el periodo"
                >
                  <AnimatedNumber value={data.avgTicket} format={formatTicket} />
                </StatTile>
              </div>

              {/* 6. Base de datos de consumidores finales (de la tabla del PDF) */}
              <section
                aria-label="Base de datos de consumidores finales"
                className="flex flex-col justify-between rounded-2xl bg-[var(--viz-surface)] p-5 ring-1 ring-inset ring-white/10 sm:p-6 lg:col-span-3"
              >
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#2dd4bf]">
                    06 · Base de consumidores
                  </span>
                  <h3 className="mt-1 flex items-center gap-2 text-[0.95rem] font-semibold text-white">
                    <Users size={16} className="text-[#2dd4bf]" />
                    Consumidores finales
                  </h3>
                  <p className="mt-1 text-xs text-[var(--viz-muted)]">
                    Relación y recurrencia con los consumidores finales conforme a los datos disponibles.
                  </p>
                </div>

                <div className="mt-4">
                  <p className="text-[2.2rem] font-bold leading-none text-white">
                    <AnimatedNumber value={data.consumers.totalConsumers} format={formatInt} />
                  </p>
                  <p className="mt-1 text-xs text-[var(--viz-muted)]">
                    Clientes activos en los últimos {periodLabel}
                  </p>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-3.5 text-xs">
                  <div>
                    <dt className="text-[var(--viz-muted)]">Clientes recurrentes</dt>
                    <dd className="tabular mt-0.5 text-sm font-bold text-[#2dd4bf]">
                      <AnimatedNumber value={data.consumers.recurringConsumers} format={formatInt} /> (
                      {Math.round(data.consumers.repeatShare * 100)}%)
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--viz-muted)]">Pedidos / cliente</dt>
                    <dd className="tabular mt-0.5 text-sm font-bold text-white">
                      {data.consumers.avgOrdersPerConsumer.toFixed(1)} prom.
                    </dd>
                  </div>
                </dl>
              </section>

              {/* ---------- Gráficas inferiores: 3. Horas pico y días | 2. Productos más vendidos | 4. Mapa de calor ---------- */}
              <ChartCard
                title="03 · Horas pico de mayor actividad"
                subtitle={`Reconoce los periodos de mayor actividad para planear recursos · pico a las ${peakHour.label}`}
                className="lg:col-span-7"
                showTable={showTable}
                table={{
                  columns: ["Hora", "Pedidos"],
                  rows: data.hours.map((item) => [item.label, formatInt(item.value)]),
                }}
              >
                <ColumnChart
                  data={data.hours}
                  unit="pedidos"
                  sparseLabels
                  ariaLabel="Pedidos por hora del día"
                />
              </ChartCard>

              <ChartCard
                title="03 · Días con más ventas"
                subtitle="Distribución de actividad por día de la semana"
                className="lg:col-span-5"
                showTable={showTable}
                table={{
                  columns: ["Día", "Pedidos"],
                  rows: data.weekdays.map((item) => [item.label, formatInt(item.value)]),
                }}
              >
                <ColumnChart data={data.weekdays} unit="pedidos" ariaLabel="Pedidos por día de la semana" />
              </ChartCard>

              <ChartCard
                title="02 · Productos más vendidos"
                subtitle="Reconoce los productos de mayor demanda para ajustar tu catálogo"
                className="lg:col-span-5"
                showTable={showTable}
                table={{
                  columns: ["Producto", "Unidades"],
                  rows: data.products.map((item) => [item.label, formatInt(item.value)]),
                }}
              >
                <RankedBars data={data.products} unit="unidades" ariaLabel="Productos más vendidos" />
              </ChartCard>

              <ChartCard
                title="04 · Mapa de calor de consumidores finales"
                subtitle="Ubica las zonas donde se concentra la actividad para evaluar cobertura y expansión"
                className="lg:col-span-7"
                showTable={showTable}
                table={{
                  columns: ["Zona", "Pedidos"],
                  rows: [...data.zones]
                    .sort((a, b) => b.orders - a.orders)
                    .map((zone) => [
                      zone.name,
                      `${formatInt(zone.orders)} (${(zone.share * 100).toFixed(0)}%)`,
                    ]),
                }}
              >
                <HeatMap zones={data.zones} />
              </ChartCard>
            </div>

            <p className="px-2 pb-1 pt-4 text-xs leading-relaxed text-slate-400">
              Datos ilustrativos de demostración. En Apphouse, los propietarios y tomadores de decisiones
              consultan la información del establecimiento conforme a su rol y a los permisos asignados.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

type StatTileProps = {
  badge: string;
  label: string;
  caption: string;
  className?: string;
  children: React.ReactNode;
};

function StatTile({ badge, label, caption, className, children }: StatTileProps) {
  return (
    <section
      aria-label={label}
      className={cn(
        "flex flex-col justify-between gap-3 rounded-2xl bg-[var(--viz-surface)] p-5 ring-1 ring-inset ring-white/10",
        className,
      )}
    >
      <div>
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#2dd4bf]">
          {badge}
        </span>
        <h3 className="mt-1 text-[0.92rem] font-semibold text-white">{label}</h3>
      </div>
      <div>
        <p className="text-[1.95rem] font-bold leading-none tracking-[-0.02em] text-white sm:text-[2.15rem]">
          {children}
        </p>
        <p className="mt-1.5 text-[0.76rem] text-[var(--viz-muted)]">{caption}</p>
      </div>
    </section>
  );
}
