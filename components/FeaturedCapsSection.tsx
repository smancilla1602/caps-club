"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Reveal } from "@/components/LandingInteractive";

type FeaturedCap = {
  id: string;
  brand: string;
  slug: string;
  name: string;
  edition: string;
  price: number;
  modality: "express" | "importacion";
  image: string;
};

export default function FeaturedCapsSection() {
  const [caps, setCaps] = useState<FeaturedCap[]>([]);

  useEffect(() => {
    const loadFeatured = async () => {
      const { data } = await supabase
        .from("caps")
        .select("id, brand, slug, name, edition, price, modality, image")
        .eq("in_stock", true)
        .order("created_at", { ascending: false })
        .limit(4);

      if (data) setCaps(data as FeaturedCap[]);
    };

    loadFeatured();
  }, []);

  if (caps.length === 0) return null;

  return (
    <section className="border-t border-[#2A2A2A] bg-[#080808] px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-[1200px]">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p
              className="text-base italic text-zinc-400 sm:text-lg"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Recién agregadas al catálogo
            </p>
            <h2
              className="mt-1 text-3xl font-extrabold tracking-[-0.03em] text-[#F4F4F0] sm:text-4xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Disponibles para apartar hoy
            </h2>
          </div>

          <Link
            href="/tienda"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2A2A] bg-[#141414] px-5 py-2.5 text-xs font-semibold text-[#F4F4F0] transition-colors hover:bg-white/[0.08]"
          >
            Ver todo el catálogo <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Reveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {caps.map((cap, idx) => (
            <Reveal key={cap.id} delay={idx * 80}>
              <Link
                href={`/apartar/${cap.slug}`}
                className="group flex h-full flex-col justify-between rounded-[24px] border border-[#2A2A2A] bg-[#141414] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-zinc-600"
              >
                <div>
                  <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#080808]">
                    <img
                      src={cap.image}
                      alt={cap.name}
                      className="h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                    />
                    <span
                      className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        cap.modality === "express"
                          ? "bg-amber-400/15 text-amber-300"
                          : "bg-emerald-400/15 text-emerald-300"
                      }`}
                    >
                      {cap.modality === "express"
                        ? "Nacional 4–7d"
                        : "Importación 12–16d"}
                    </span>
                  </div>

                  <p className="mt-3 text-[11px] uppercase tracking-wider text-zinc-500">
                    {cap.brand} · {cap.edition}
                  </p>
                  <h3 className="mt-0.5 text-base font-bold text-[#F4F4F0]">
                    {cap.name}
                  </h3>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#2A2A2A] pt-3">
                  <div>
                    <p className="text-[10px] text-zinc-500">Precio final</p>
                    <p className="text-base font-extrabold text-[#F4F4F0]">
                      ${cap.price} MXN
                    </p>
                  </div>
                  <span className="rounded-full bg-[#F4F4F0] px-3.5 py-1.5 text-xs font-bold text-[#080808] transition-colors group-hover:bg-white">
                    Apartar $150
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}