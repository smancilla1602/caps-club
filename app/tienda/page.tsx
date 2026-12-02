"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  Clock,
  Plane,
  Zap,
  MapPin,
  ArrowUpRight,
  PackageX,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export type CapProduct = {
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

export default function TiendaPage() {
  const [caps, setCaps] = useState<CapProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalityFilter, setModalityFilter] = useState<
    "todas" | "express" | "importacion"
  >("todas");

  useEffect(() => {
    const fetchCaps = async () => {
      const { data } = await supabase
        .from("caps")
        .select("*")
        .order("created_at", { ascending: false });

      setCaps(data || []);
      setLoading(false);
    };

    fetchCaps();
  }, []);

  const filteredCaps = caps.filter((cap) => {
    const matchesModality =
      modalityFilter === "todas" || cap.modality === modalityFilter;
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      cap.name.toLowerCase().includes(q) ||
      cap.brand.toLowerCase().includes(q) ||
      cap.edition.toLowerCase().includes(q);
    return matchesModality && matchesSearch;
  });

  return (
    <section className="mx-auto max-w-[1200px] px-4 pb-24 pt-8 sm:px-6 sm:pt-12">
      {/* Encabezado y controles */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#2A2A2A] pb-6 lg:flex-row lg:items-end">
        <div>
          <p
            className="text-base italic text-zinc-400 sm:text-lg"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Estilo que distingue · Aparta con $150 MXN
          </p>
          <h1
            className="mt-1 text-4xl font-extrabold tracking-[-0.04em] text-[#F4F4F0] sm:text-6xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            catálogo disponible
          </h1>
        </div>

        {/* Buscador y filtros */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar modelo o marca..."
              className="w-full rounded-full border border-[#2A2A2A] bg-[#141414] py-2.5 pl-11 pr-4 text-xs text-[#F4F4F0] placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none sm:w-64 sm:text-sm"
            />
          </div>

          <div className="inline-flex rounded-full border border-[#2A2A2A] bg-[#141414] p-1">
            {[
              { key: "todas", label: "Todas" },
              { key: "express", label: "Nacional" },
              { key: "importacion", label: "Importación" },
            ].map((tab) => {
              const active = modalityFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() =>
                    setModalityFilter(
                      tab.key as "todas" | "express" | "importacion"
                    )
                  }
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#F4F4F0] text-[#080808]"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Cinta informativa local */}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-400">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#F4F4F0]">
          <MapPin className="h-3.5 w-3.5 text-emerald-400" />
          Entregas en Minatitlán, Colima
        </span>
        <span>·</span>
        <span>
          Apartado inicial: <strong className="text-[#F4F4F0]">$150 MXN</strong>
        </span>
        <span>·</span>
        <span>Liquidas el resto al recibir · Punto medio sin costo / Domicilio +$40</span>
      </div>

      {/* Grid de productos */}
      {loading ? (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-96 animate-pulse rounded-[28px] border border-[#2A2A2A] bg-[#141414]"
            />
          ))}
        </div>
      ) : filteredCaps.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-[28px] border border-[#2A2A2A] bg-[#141414] px-6 py-16 text-center">
          <PackageX className="h-10 w-10 text-zinc-500" />
          <h2 className="mt-3 text-lg font-bold text-[#F4F4F0]">
            No hay modelos disponibles con ese filtro
          </h2>
          <p className="mt-1 max-w-md text-xs text-zinc-400 sm:text-sm">
            Prueba limpiando la búsqueda o cambia entre Nacional e Importación.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredCaps.map((cap) => {
            const isImport = cap.modality === "importacion";
            const badgeText = isImport
              ? `Importación · ${cap.delivery_days || "12–16 días"}`
              : `Nacional · ${cap.delivery_days || "4–7 días"}`;

            const cardContent = (
              <article
                className={`group flex h-full flex-col justify-between rounded-[28px] border border-[#2A2A2A] bg-[#141414] p-4 transition-all duration-300 ${
                  cap.in_stock
                    ? "hover:-translate-y-1 hover:border-zinc-700"
                    : "opacity-60"
                }`}
              >
                <div>
                  {/* Badge de modalidad */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${
                        isImport
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : "border-[#2A2A2A] bg-[#080808] text-zinc-300"
                      }`}
                    >
                      {isImport ? (
                        <Plane className="h-3 w-3" />
                      ) : (
                        <Zap className="h-3 w-3 text-amber-300" />
                      )}
                      {badgeText}
                    </span>

                    {!cap.in_stock && (
                      <span className="rounded-full bg-red-500/20 px-2.5 py-0.5 text-[10px] font-bold text-red-300">
                        Agotada
                      </span>
                    )}
                  </div>

                  {/* Contenedor de imagen */}
                  <div className="mt-3 aspect-square overflow-hidden rounded-[22px] bg-[#080808]">
                    <img
                      src={cap.image}
                      alt={cap.name}
                      className="h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  {/* Marca y título */}
                  <p className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    {cap.brand}
                  </p>
                  <h2
                    className="mt-0.5 text-lg font-extrabold leading-snug text-[#F4F4F0]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {cap.name}
                  </h2>
                  <p className="mt-1 line-clamp-1 text-xs text-zinc-400">
                    {cap.edition}
                  </p>
                </div>

                {/* Precio y acción */}
                <div className="mt-5 flex items-end justify-between border-t border-[#2A2A2A] pt-4">
                  <div>
                    <span className="block text-[11px] text-zinc-500">
                      Precio total
                    </span>
                    <span className="text-lg font-extrabold text-[#F4F4F0]">
                      ${cap.price} MXN
                    </span>
                  </div>

                  {cap.in_stock ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F4F0] px-3.5 py-1.5 text-xs font-bold text-[#080808] transition-colors group-hover:bg-white">
                      Apartar <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#2A2A2A] px-3 py-1.5 text-xs text-zinc-500">
                      <Clock className="h-3 w-3" /> Sin stock
                    </span>
                  )}
                </div>
              </article>
            );

            return cap.in_stock ? (
              <Link
                key={cap.id}
                href={`/gorra/${cap.slug}`}
                className="block h-full"
              >
                {cardContent}
              </Link>
            ) : (
              <div key={cap.id} className="h-full cursor-not-allowed">
                {cardContent}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}