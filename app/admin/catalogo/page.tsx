"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PlusCircle, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

type CapRow = {
  id: string;
  brand: string;
  slug: string;
  name: string;
  price: number;
  modality: "express" | "importacion";
  image: string;
  in_stock: boolean;
};

export default function AdminCatalogoPage() {
  const [caps, setCaps] = useState<CapRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCaps = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("caps")
      .select("id, brand, slug, name, price, modality, image, in_stock")
      .order("created_at", { ascending: false });
    setCaps(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadCaps();
  }, []);

  const toggleCapStock = async (cap: CapRow) => {
    const next = !cap.in_stock;
    await supabase.from("caps").update({ in_stock: next }).eq("id", cap.id);
    setCaps((prev) =>
      prev.map((c) => (c.id === cap.id ? { ...c, in_stock: next } : c))
    );
  };

  const handlePriceUpdate = async (capId: string, newPrice: number) => {
    if (!newPrice || newPrice < 1) return;
    await supabase.from("caps").update({ price: newPrice }).eq("id", capId);
    setCaps((prev) =>
      prev.map((c) => (c.id === capId ? { ...c, price: newPrice } : c))
    );
  };

  const handleDeleteCap = async (cap: CapRow) => {
    // Limpiar también sus archivos en Supabase Storage
    const { data: files } = await supabase.storage
      .from("gorras")
      .list(cap.slug);

    if (files && files.length > 0) {
      const paths = files.map((f) => `${cap.slug}/${f.name}`);
      await supabase.storage.from("gorras").remove(paths);
    }

    await supabase.from("caps").delete().eq("id", cap.id);
    setCaps((prev) => prev.filter((c) => c.id !== cap.id));
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p
            className="text-base italic text-zinc-400"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Control de modelos activos
          </p>
          <h1
            className="mt-1 text-3xl font-extrabold tracking-[-0.03em]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Catálogo / Stock ({caps.length})
          </h1>
        </div>

        <Link
          href="/admin/agregar"
          className="inline-flex items-center gap-2 rounded-full bg-[#F4F4F0] px-5 py-2.5 text-xs font-bold text-[#080808] hover:bg-white"
        >
          <PlusCircle className="h-4 w-4" />
          Nueva gorra
        </Link>
      </div>

      {loading ? (
        <div className="mt-6 rounded-[24px] border border-[#2A2A2A] bg-[#141414] p-10 text-center text-sm text-zinc-400">
          Cargando catálogo...
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {caps.map((cap) => (
            <div
              key={cap.id}
              className="flex flex-col justify-between rounded-[24px] border border-[#2A2A2A] bg-[#141414] p-5"
            >
              <div>
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#080808]">
                  <img
                    src={cap.image}
                    alt={cap.name}
                    className="h-full w-full object-contain p-3"
                  />
                  <span
                    className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                      cap.in_stock
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-red-500/20 text-red-300"
                    }`}
                  >
                    {cap.in_stock ? "Disponible" : "Agotada"}
                  </span>
                </div>

                <p className="mt-3 text-[11px] uppercase tracking-wider text-zinc-500">
                  {cap.brand} ·{" "}
                  {cap.modality === "express"
                    ? "Nacional 4–7d"
                    : "Importación 12–16d"}
                </p>
                <h3 className="mt-0.5 text-base font-bold text-[#F4F4F0]">
                  {cap.name}
                </h3>
              </div>

              <div className="mt-4 space-y-3 border-t border-[#2A2A2A] pt-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-zinc-400">Precio MXN:</span>
                  <input
                    type="number"
                    defaultValue={cap.price}
                    onBlur={(e) =>
                      handlePriceUpdate(cap.id, Number(e.target.value))
                    }
                    className="w-24 rounded-xl border border-[#2A2A2A] bg-[#080808] px-2.5 py-1 text-right text-xs font-bold text-[#F4F4F0]"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleCapStock(cap)}
                    className="flex-1 rounded-xl border border-[#2A2A2A] bg-[#080808] py-2 text-xs font-semibold text-[#F4F4F0] hover:bg-white/[0.06]"
                  >
                    {cap.in_stock ? "Marcar agotada" : "Activar stock"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCap(cap)}
                    title="Eliminar modelo"
                    className="rounded-xl border border-[#2A2A2A] bg-[#080808] p-2 text-zinc-400 hover:border-red-500/40 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}