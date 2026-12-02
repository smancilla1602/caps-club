"use client";

import { useEffect, useState } from "react";
import {
  RefreshCw,
  DollarSign,
  Clock,
  TrendingUp,
  Package,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { normalizeOrderStatus } from "@/lib/orderStatus";

type OrderMetric = {
  apartado_amount: number;
  remaining_amount: number;
  delivery_type: string;
  status: string;
};

export default function AdminFinanzasPage() {
  const [orders, setOrders] = useState<OrderMetric[]>([]);
  const [capsStats, setCapsStats] = useState({ total: 0, available: 0 });
  const [loading, setLoading] = useState(true);

  const loadMetrics = async () => {
    setLoading(true);
    const [{ data: ordersData }, { data: capsData }] = await Promise.all([
      supabase
        .from("orders")
        .select("apartado_amount, remaining_amount, delivery_type, status"),
      supabase.from("caps").select("in_stock"),
    ]);

    setOrders(ordersData || []);
    const allCaps = capsData || [];
    setCapsStats({
      total: allCaps.length,
      available: allCaps.filter((c) => c.in_stock).length,
    });
    setLoading(false);
  };

  useEffect(() => {
    loadMetrics();
  }, []);

  const confirmedOrders = orders.filter(
    (o) => normalizeOrderStatus(o.status) !== "pendiente_pago"
  );
  const deliveredOrders = orders.filter(
    (o) => normalizeOrderStatus(o.status) === "entregada"
  );
  const activeOrders = orders.filter(
    (o) => normalizeOrderStatus(o.status) !== "entregada"
  );

  const collectedApartados = confirmedOrders.reduce(
    (acc, o) => acc + (o.apartado_amount || 150),
    0
  );
  const pendingToCollect = activeOrders
    .filter((o) => normalizeOrderStatus(o.status) !== "pendiente_pago")
    .reduce((acc, o) => acc + (o.remaining_amount || 0), 0);
  const totalClosedRevenue = deliveredOrders.reduce(
    (acc, o) => acc + (o.apartado_amount || 150) + (o.remaining_amount || 0),
    0
  );
  const pendingValidationCount = orders.filter(
    (o) => normalizeOrderStatus(o.status) === "pendiente_pago"
  ).length;
  const readyOrTransitCount = orders.filter((o) => {
    const st = normalizeOrderStatus(o.status);
    return st === "en_transito" || st === "entrega_local";
  }).length;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p
            className="text-base italic text-zinc-400"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Estado financiero del negocio
          </p>
          <h1
            className="mt-1 text-3xl font-extrabold tracking-[-0.03em]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Resumen & Finanzas
          </h1>
        </div>
        <button
          type="button"
          onClick={loadMetrics}
          className="inline-flex items-center gap-2 rounded-full border border-[#2A2A2A] bg-[#141414] px-4 py-2 text-xs font-semibold hover:bg-white/[0.08]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {loading ? "Actualizando..." : "Actualizar datos"}
        </button>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[24px] border border-[#2A2A2A] bg-[#141414] p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs">Apartados confirmados</span>
            <DollarSign className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-3 text-2xl font-extrabold text-emerald-400">
            ${collectedApartados.toLocaleString("es-MX")} MXN
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            {confirmedOrders.length} pedidos con anticipo validado
          </p>
        </div>

        <div className="rounded-[24px] border border-[#2A2A2A] bg-[#141414] p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs">Por cobrar contra entrega</span>
            <Clock className="h-4 w-4 text-amber-300" />
          </div>
          <p className="mt-3 text-2xl font-extrabold text-amber-300">
            ${pendingToCollect.toLocaleString("es-MX")} MXN
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Saldo pendiente de pedidos en curso
          </p>
        </div>

        <div className="rounded-[24px] border border-[#2A2A2A] bg-[#141414] p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs">Ventas liquidadas</span>
            <TrendingUp className="h-4 w-4 text-[#F4F4F0]" />
          </div>
          <p className="mt-3 text-2xl font-extrabold text-[#F4F4F0]">
            ${totalClosedRevenue.toLocaleString("es-MX")} MXN
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            {deliveredOrders.length} entregas completadas
          </p>
        </div>

        <div className="rounded-[24px] border border-[#2A2A2A] bg-[#141414] p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs">Modelos en catálogo</span>
            <Package className="h-4 w-4 text-zinc-400" />
          </div>
          <p className="mt-3 text-2xl font-extrabold text-[#F4F4F0]">
            {capsStats.available}{" "}
            <span className="text-sm font-normal text-zinc-500">
              / {capsStats.total}
            </span>
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Piezas disponibles actualmente
          </p>
        </div>
      </div>

      {/* Desglose operativo */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-[24px] border border-[#2A2A2A] bg-[#141414] p-6">
          <h2 className="text-sm font-bold text-[#F4F4F0]">
            Distribución de entregas en Minatitlán
          </h2>
          <div className="mt-4 space-y-3 text-xs sm:text-sm">
            <div className="flex justify-between border-b border-[#2A2A2A] pb-2">
              <span className="text-zinc-400">Punto medio ($0)</span>
              <span className="font-semibold">
                {orders.filter((o) => o.delivery_type !== "domicilio").length}{" "}
                pedidos
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">A domicilio (+$40)</span>
              <span className="font-semibold">
                {orders.filter((o) => o.delivery_type === "domicilio").length}{" "}
                pedidos
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-[24px] border border-[#2A2A2A] bg-[#141414] p-6">
          <h2 className="text-sm font-bold text-[#F4F4F0]">
            Acciones pendientes hoy
          </h2>
          <p className="mt-3 text-xs leading-6 text-zinc-400 sm:text-sm">
            Tienes{" "}
            <strong className="text-amber-300">
              {pendingValidationCount} comprobantes
            </strong>{" "}
            en validación de pago y{" "}
            <strong className="text-[#F4F4F0]">
              {readyOrTransitCount} gorras
            </strong>{" "}
            en tránsito o listas para entrega local.
          </p>
        </div>
      </div>
    </div>
  );
}