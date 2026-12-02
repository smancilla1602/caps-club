"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  ShieldCheck,
  MapPin,
  Truck,
  ArrowUpRight,
  Plane,
  Zap,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

const ANGLE_LABELS = ["Frente", "Perfil", "Atrás"];
const APARTADO_AMOUNT = 150;

type CapDetail = {
  id: string;
  brand: string;
  slug: string;
  name: string;
  edition: string;
  price: number;
  modality: "express" | "importacion";
  delivery_days: string;
  image: string;
  angles: string[];
  description: string;
  in_stock: boolean;
};

function GorraDetailContent() {
  const params = useParams();
  const slug = typeof params.slug === "string" ? params.slug : "";

  const [cap, setCap] = useState<CapDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeAngle, setActiveAngle] = useState(0);
  const [deliveryType, setDeliveryType] = useState<"punto-medio" | "domicilio">(
    "punto-medio"
  );

  useEffect(() => {
    const fetchCap = async () => {
      if (!slug) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("caps")
        .select("*")
        .eq("slug", slug)
        .single();

      setCap(data || null);
      setLoading(false);
    };

    fetchCap();
  }, [slug]);

  if (loading) {
    return (
      <section className="mx-auto max-w-[1200px] px-4 py-32 text-center text-sm text-zinc-400">
        Cargando detalles de la gorra...
      </section>
    );
  }

  if (!cap) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-[1200px] flex-col items-center justify-center px-4 pt-24 text-center">
        <p
          className="text-xl italic text-zinc-400"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          Pieza no encontrada
        </p>
        <h1
          className="mt-1 text-3xl font-extrabold text-[#F4F4F0]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Esta gorra no está en el catálogo
        </h1>
        <Link
          href="/tienda"
          className="mt-6 inline-flex items-center gap-2 rounded-[28px] bg-[#F4F4F0] px-6 py-3 text-sm font-semibold text-[#080808] transition-transform active:scale-[0.97]"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al catálogo
        </Link>
      </section>
    );
  }

  const anglesList =
    cap.angles && cap.angles.length > 0 ? cap.angles : [cap.image];
  const isImport = cap.modality === "importacion";
  const shippingCost = deliveryType === "domicilio" ? 40 : 0;
  const totalWithShipping = cap.price + shippingCost;
  const remainingOnDelivery = totalWithShipping - APARTADO_AMOUNT;

  return (
    <section className="mx-auto max-w-[1200px] px-4 pb-28 pt-24 sm:px-6 sm:pt-28">
      <Link
        href="/tienda"
        className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 transition-colors hover:text-[#F4F4F0] sm:text-sm"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a tienda
      </Link>

      <div className="mt-4 grid grid-cols-1 gap-6 lg:mt-6 lg:grid-cols-12 lg:gap-10">
        {/* COLUMNA IZQUIERDA (7 cols): Visor de Gorra */}
        <div className="lg:col-span-7">
          <div className="relative flex min-h-[340px] flex-col items-center justify-between overflow-hidden rounded-[28px] border border-[#2A2A2A] bg-[#141414] p-4 sm:min-h-[520px] sm:p-6">
            {/* Etiquetas superiores */}
            <div className="z-10 flex w-full flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium sm:text-xs ${
                  isImport
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "border-[#2A2A2A] bg-[#080808] text-[#F4F4F0]"
                }`}
              >
                {isImport ? (
                  <Plane className="h-3.5 w-3.5" />
                ) : (
                  <Zap className="h-3.5 w-3.5 text-amber-300" />
                )}
                {isImport ? "Importación" : "Nacional"} ·{" "}
                {cap.delivery_days || (isImport ? "12–16 días" : "4–7 días")}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400 sm:text-xs">
                <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                Minatitlán, Colima
              </span>
            </div>

            {/* Imagen protagonista ampliada */}
            <div className="my-2 flex w-full flex-1 items-center justify-center sm:my-4">
              <img
                src={anglesList[activeAngle] || cap.image}
                alt={`${cap.name} - ${ANGLE_LABELS[activeAngle] || "Vista"}`}
                className="h-[230px] w-full scale-105 object-contain transition-all duration-300 sm:h-[380px] lg:h-[430px]"
              />
            </div>

            {/* Selector de vistas */}
            {anglesList.length > 1 && (
              <div className="z-10 inline-flex rounded-full border border-[#2A2A2A] bg-[#080808]/90 p-1 backdrop-blur-md">
                {anglesList.map((_, index) => {
                  const isSelected = activeAngle === index;
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setActiveAngle(index)}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
                        isSelected
                          ? "bg-[#F4F4F0] text-[#080808]"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      {ANGLE_LABELS[index] || `Vista ${index + 1}`}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* COLUMNA DERECHA (5 cols): Info + Configurador de Apartado */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <p
              className="text-sm italic text-zinc-400 sm:text-lg"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {cap.brand} · {cap.edition}
            </p>

            <h1
              className="mt-1 text-2xl font-extrabold tracking-[-0.014em] text-[#F4F4F0] sm:text-4xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {cap.name}
            </h1>

            <div className="mt-3 flex items-baseline gap-2 border-b border-[#2A2A2A] pb-4 sm:mt-4 sm:pb-5">
              <span className="text-3xl font-extrabold text-[#F4F4F0]">
                ${cap.price}
              </span>
              <span className="text-sm text-zinc-400">MXN precio total</span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:mt-4">
              {cap.description}
            </p>

            {/* Selector de Modalidad de Entrega */}
            <div className="mt-5 sm:mt-6">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                1. Elige cómo recibes tu pedido en Minatitlán
              </label>

              <div className="mt-2.5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryType("punto-medio")}
                  className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                    deliveryType === "punto-medio"
                      ? "border-[#F4F4F0] bg-[#141414]"
                      : "border-[#2A2A2A] bg-[#080808] opacity-70 hover:opacity-100"
                  }`}
                >
                  <MapPin className="h-4 w-4 text-[#F4F4F0]" />
                  <span className="mt-2 text-xs font-bold text-[#F4F4F0] sm:text-sm">
                    Punto medio
                  </span>
                  <span className="mt-0.5 text-xs text-zinc-400">
                    Gratis ($0 MXN)
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryType("domicilio")}
                  className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                    deliveryType === "domicilio"
                      ? "border-[#F4F4F0] bg-[#141414]"
                      : "border-[#2A2A2A] bg-[#080808] opacity-70 hover:opacity-100"
                  }`}
                >
                  <Truck className="h-4 w-4 text-[#F4F4F0]" />
                  <span className="mt-2 text-xs font-bold text-[#F4F4F0] sm:text-sm">
                    A domicilio
                  </span>
                  <span className="mt-0.5 text-xs text-zinc-400">
                    +$40 MXN envío
                  </span>
                </button>
              </div>
            </div>

            {/* Desglose transparente */}
            <div className="mt-5 rounded-2xl border border-[#2A2A2A] bg-[#141414] p-4 sm:mt-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-zinc-400">Apartas hoy (transferencia)</span>
                <span className="font-bold text-[#F4F4F0]">
                  ${APARTADO_AMOUNT} MXN
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-[#2A2A2A] pt-2 text-sm">
                <span className="text-zinc-400">
                  Liquidas al recibir (
                  {deliveryType === "domicilio" ? "con envío" : "punto medio"})
                </span>
                <span className="font-semibold text-zinc-200">
                  ${remainingOnDelivery} MXN
                </span>
              </div>
            </div>
          </div>

          {/* CTA Principal */}
          <div className="mt-6">
            {cap.in_stock ? (
              <Link
                href={`/apartar/${cap.slug}?entrega=${deliveryType}`}
                className="flex w-full items-center justify-center gap-2 rounded-[28px] bg-[#F4F4F0] px-6 py-4 text-sm font-bold text-[#080808] transition-all duration-150 hover:bg-white active:scale-[0.98]"
              >
                Apartar ahora con $150 MXN
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            ) : (
              <div className="w-full rounded-[28px] border border-[#2A2A2A] bg-[#141414] py-4 text-center text-sm font-semibold text-zinc-500">
                Modelo agotado por el momento
              </div>
            )}

            <div className="mt-3 flex items-center justify-center gap-4 text-[11px] text-zinc-500">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> Revisión previa de calidad
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" /> Folio único al instante
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function GorraDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-zinc-400">Cargando gorra...</div>
      }
    >
      <GorraDetailContent />
    </Suspense>
  );
}