"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Check,
  Clock,
  MapPin,
  Package,
  UploadCloud,
  CheckCircle2,
  ArrowUpRight,
  Copy,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { ORDER_STEPS, normalizeOrderStatus } from "@/lib/orderStatus";
import { convertToWebp } from "@/lib/imageToWebp";

type CustomerOrder = {
  id: string;
  folio: string;
  cap_name: string;
  cap_price: number;
  delivery_type: string;
  address: string | null;
  apartado_amount: number;
  remaining_amount: number;
  status: string;
  receipt_url?: string | null;
  created_at: string;
};

export default function MisPedidosPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingOrderId, setUploadingOrderId] = useState<string | null>(null);
  const [copiedFolio, setCopiedFolio] = useState<string | null>(null);

  const loadOrders = async (uid: string) => {
    const { data } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false });

    setOrders(data || []);
  };

  useEffect(() => {
    const init = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        router.replace("/login?redirect=/mis-pedidos");
        return;
      }

      setUserId(session.user.id);
      await loadOrders(session.user.id);
      setLoading(false);
    };

    init();
  }, [router]);

  const handleLateReceiptUpload = async (order: CustomerOrder, file: File) => {
    if (!userId) return;
    setUploadingOrderId(order.id);

    try {
      const webpFile = await convertToWebp(file, 1200, 0.82);
      const ext = webpFile.name.split(".").pop() || "webp";
      const filePath = `${userId}/${order.folio}-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("comprobantes")
        .upload(filePath, webpFile, {
          contentType: webpFile.type,
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from("comprobantes")
        .getPublicUrl(filePath);

      await supabase
        .from("orders")
        .update({ receipt_url: publicData.publicUrl })
        .eq("id", order.id);

      await loadOrders(userId);
    } finally {
      setUploadingOrderId(null);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-sm text-zinc-400">
        Cargando tus pedidos...
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-[960px] px-4 pb-24 pt-8 sm:px-6 sm:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2A2A] pb-6">
        <div>
          <p
            className="text-base italic text-zinc-400 sm:text-lg"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Seguimiento en vivo · Minatitlán, Colima
          </p>
          <h1
            className="mt-1 text-3xl font-extrabold tracking-[-0.03em] text-[#F4F4F0] sm:text-5xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            mis pedidos
          </h1>
        </div>

        <Link
          href="/tienda"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2A2A] bg-[#141414] px-4 py-2 text-xs font-semibold text-[#F4F4F0] hover:bg-white/[0.08]"
        >
          Ver catálogo <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="mt-8 rounded-[28px] border border-[#2A2A2A] bg-[#141414] p-10 text-center">
          <Package className="mx-auto h-10 w-10 text-zinc-500" />
          <h2 className="mt-3 text-lg font-bold text-[#F4F4F0]">
            Aún no tienes apartados activos
          </h2>
          <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
            Elige tu modelo favorito y apártalo con $150 MXN.
          </p>
          <Link
            href="/tienda"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#F4F4F0] px-6 py-3 text-xs font-bold text-[#080808]"
          >
            Explorar gorras <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {orders.map((order) => {
            const currentKey = normalizeOrderStatus(order.status);
            const currentStepIndex = ORDER_STEPS.findIndex(
              (s) => s.key === currentKey
            );
            const activeStep = ORDER_STEPS[currentStepIndex] || ORDER_STEPS[0];

            return (
              <article
                key={order.id}
                className="rounded-[28px] border border-[#2A2A2A] bg-[#141414] p-5 sm:p-7"
              >
                {/* Cabecera de orden */}
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#2A2A2A] pb-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-[#080808] px-3 py-1 font-mono text-xs font-bold text-[#F4F4F0]">
                        Folio / Concepto: {order.folio}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(order.folio);
                          setCopiedFolio(order.id);
                          setTimeout(() => setCopiedFolio(null), 2000);
                        }}
                        title="Copiar concepto"
                        className="inline-flex items-center gap-1 rounded-full border border-[#2A2A2A] bg-[#080808] px-2.5 py-1 text-[11px] text-zinc-400 hover:text-white"
                      >
                        {copiedFolio === order.id ? (
                          <Check className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                    </div>

                    <h2
                      className="mt-2 text-xl font-extrabold text-[#F4F4F0] sm:text-2xl"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {order.cap_name}
                    </h2>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-bold text-emerald-300">
                      <Clock className="h-3.5 w-3.5" />
                      {activeStep.clientTitle}
                    </span>
                    <p className="mt-1.5 text-xs text-zinc-400">
                      Restante al recibir:{" "}
                      <strong className="text-[#F4F4F0]">
                        ${order.remaining_amount} MXN
                      </strong>
                    </p>
                  </div>
                </div>

                {/* LÍNEA DE PROGRESO VISUAL (STEPPER) */}
                <div className="py-6">
                  <div className="relative flex items-start justify-between">
                    {/* Línea base gris */}
                    <div className="absolute left-4 right-4 top-4 h-0.5 bg-[#2A2A2A]" />
                    {/* Línea de progreso activa */}
                    <div
                      className="absolute left-4 top-4 h-0.5 bg-emerald-400 transition-all duration-500"
                      style={{
                        width: `calc(${
                          (currentStepIndex / (ORDER_STEPS.length - 1)) * 100
                        }% - 2rem)`,
                      }}
                    />

                    {ORDER_STEPS.map((step, idx) => {
                      const isCompleted = idx < currentStepIndex;
                      const isCurrent = idx === currentStepIndex;

                      return (
                        <div
                          key={step.key}
                          className="relative z-10 flex flex-1 flex-col items-center text-center"
                        >
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold transition-all ${
                              isCompleted
                                ? "border-emerald-400 bg-emerald-400 text-[#080808]"
                                : isCurrent
                                ? "border-[#F4F4F0] bg-[#F4F4F0] text-[#080808] ring-4 ring-white/10"
                                : "border-[#2A2A2A] bg-[#080808] text-zinc-500"
                            }`}
                          >
                            {isCompleted ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              step.stepNumber
                            )}
                          </div>
                          <span
                            className={`mt-2 max-w-[78px] text-[10px] font-semibold leading-tight sm:max-w-[110px] sm:text-xs ${
                              isCurrent
                                ? "text-[#F4F4F0]"
                                : isCompleted
                                ? "text-emerald-300"
                                : "text-zinc-500"
                            }`}
                          >
                            {step.adminLabel.replace(/^\d+\.\s*/, "")}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Tarjeta con el detalle de la etapa actual */}
                  <div className="mt-5 rounded-2xl border border-[#2A2A2A] bg-[#080808] p-4">
                    <p className="text-xs font-bold text-[#F4F4F0] sm:text-sm">
                      {activeStep.clientTitle}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-zinc-400">
                      {activeStep.clientDescription}
                    </p>
                  </div>
                </div>

                {/* Pie: Entrega y estado del comprobante */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2A2A2A] pt-4 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-zinc-400">
                    <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                    {order.delivery_type === "domicilio"
                      ? `Domicilio: ${order.address || "Minatitlán, Col."}`
                      : "Punto medio en Minatitlán ($0)"}
                  </span>

                  {order.receipt_url ? (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      Comprobante adjuntado
                    </span>
                  ) : (
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-amber-300 px-3.5 py-1.5 font-bold text-[#080808] hover:bg-amber-200">
                      <UploadCloud className="h-3.5 w-3.5" />
                      {uploadingOrderId === order.id
                        ? "Subiendo..."
                        : "Subir comprobante ahora"}
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleLateReceiptUpload(order, file);
                        }}
                      />
                    </label>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}