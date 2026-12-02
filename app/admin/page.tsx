"use client";

import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  FileImage,
  CheckCircle2,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { ORDER_STEPS, normalizeOrderStatus } from "@/lib/orderStatus";

type Order = {
  id: string;
  folio: string;
  cap_name: string;
  cap_price: number;
  customer_name: string;
  whatsapp: string;
  delivery_type: string;
  address: string | null;
  apartado_amount: number;
  remaining_amount: number;
  status: string;
  receipt_url?: string | null;
  created_at: string;
};

export default function AdminPedidosPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("todos");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [receiptModalUrl, setReceiptModalUrl] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    setOrders(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    await supabase.from("orders").update({ status: newStatus }).eq("id", orderId);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
    setUpdatingId(null);
  };

  const filteredOrders = orders.filter((o) => {
    const normalized = normalizeOrderStatus(o.status);
    const matchesStatus =
      statusFilter === "todos" || normalized === statusFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      o.folio.toLowerCase().includes(q) ||
      o.customer_name.toLowerCase().includes(q) ||
      o.cap_name.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p
            className="text-base italic text-zinc-400"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Gestión de apartados y comprobantes
          </p>
          <h1
            className="mt-1 text-3xl font-extrabold tracking-[-0.03em]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Pedidos ({filteredOrders.length})
          </h1>
        </div>

        <button
          type="button"
          onClick={loadOrders}
          className="inline-flex items-center gap-2 rounded-full border border-[#2A2A2A] bg-[#141414] px-4 py-2 text-xs font-semibold hover:bg-white/[0.08]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Actualizar
        </button>
      </div>

      {/* Buscador y filtros */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por folio/concepto (CC-...), cliente o gorra..."
            className="w-full rounded-full border border-[#2A2A2A] bg-[#141414] py-2.5 pl-11 pr-4 text-xs text-[#F4F4F0] placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none sm:text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-full border border-[#2A2A2A] bg-[#141414] px-4 py-2.5 text-xs font-semibold text-[#F4F4F0] focus:border-zinc-500 focus:outline-none"
        >
          <option value="todos">Todos los estatus</option>
          {ORDER_STEPS.map((step) => (
            <option key={step.key} value={step.key}>
              {step.adminLabel}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="mt-6 rounded-[28px] border border-[#2A2A2A] bg-[#141414] p-10 text-center text-sm text-zinc-400">
          Cargando pedidos...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="mt-6 rounded-[28px] border border-[#2A2A2A] bg-[#141414] p-10 text-center text-sm text-zinc-400">
          No se encontraron pedidos con ese filtro.
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-[26px] border border-[#2A2A2A] bg-[#141414] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#2A2A2A] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#080808] px-2.5 py-0.5 font-mono text-xs font-bold text-amber-300">
                      Concepto: {order.folio}
                    </span>
                    <span className="text-xs font-medium text-zinc-300">
                      {order.customer_name}
                    </span>
                    <span className="text-xs text-zinc-500">
                      · Tel: {order.whatsapp}
                    </span>
                  </div>
                  <h2
                    className="mt-1.5 text-lg font-bold text-[#F4F4F0]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {order.cap_name}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {order.receipt_url ? (
                    <button
                      type="button"
                      onClick={() =>
                        setReceiptModalUrl(order.receipt_url || null)
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                    >
                      <FileImage className="h-3.5 w-3.5" />
                      Ver comprobante
                    </button>
                  ) : (
                    <span className="rounded-full border border-[#2A2A2A] bg-[#080808] px-3 py-2 text-[11px] text-zinc-500">
                      Sin comprobante adjunto
                    </span>
                  )}

                  <select
                    value={normalizeOrderStatus(order.status)}
                    disabled={updatingId === order.id}
                    onChange={(e) =>
                      handleStatusChange(order.id, e.target.value)
                    }
                    className="rounded-full border border-[#2A2A2A] bg-[#080808] px-3.5 py-2 text-xs font-semibold text-[#F4F4F0] focus:border-zinc-500 focus:outline-none"
                  >
                    {ORDER_STEPS.map((step) => (
                      <option key={step.key} value={step.key}>
                        {step.adminLabel}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3 sm:text-sm">
                <div>
                  <p className="text-zinc-500">Entrega en Minatitlán</p>
                  <p className="font-medium text-[#F4F4F0]">
                    {order.delivery_type === "domicilio"
                      ? `Domicilio: ${order.address || "Sin dirección"}`
                      : "Punto medio ($0)"}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-500">Apartado inicial</p>
                  <p className="font-semibold text-emerald-400">
                    ${order.apartado_amount} MXN
                  </p>
                </div>
                <div>
                  <p className="text-zinc-500">Saldo contra entrega</p>
                  <p className="font-bold text-[#F4F4F0]">
                    ${order.remaining_amount} MXN
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL VISOR DE COMPROBANTE */}
      {receiptModalUrl && (
        <div
          onClick={() => setReceiptModalUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-lg overflow-hidden rounded-[28px] border border-[#2A2A2A] bg-[#141414] p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-bold text-[#F4F4F0]">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Comprobante de transferencia
              </span>
              <button
                type="button"
                onClick={() => setReceiptModalUrl(null)}
                className="rounded-full bg-[#080808] p-1.5 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={receiptModalUrl}
              alt="Comprobante de pago"
              className="max-h-[75vh] w-full rounded-2xl bg-[#080808] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}