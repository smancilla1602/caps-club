"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Upload, Sparkles, Loader2 } from "lucide-react";
import { removeBackground } from "@imgly/background-removal";
import { supabase } from "@/lib/supabase";
import { convertToWebp } from "@/lib/imageToWebp";

type AngleKey = "front" | "side" | "back";

export default function AdminAgregarPage() {
  const router = useRouter();
  const [brand, setBrand] = useState("New Era");
  const [name, setName] = useState("");
  const [edition, setEdition] = useState("Edición Seleccionada");
  const [price, setPrice] = useState("449");
  const [modality, setModality] = useState<"express" | "importacion">("express");
  const [description, setDescription] = useState("");

  // Interruptor de recorte automático de fondo
  const [autoRemoveBg, setAutoRemoveBg] = useState(true);

  // Archivos ya listos (recortados o originales) y sus vistas previas
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [sideFile, setSideFile] = useState<File | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);

  const [previews, setPreviews] = useState<{
    front: string | null;
    side: string | null;
    back: string | null;
  }>({ front: null, side: null, back: null });

  const [processingSlot, setProcessingSlot] = useState<AngleKey | null>(null);
  const [savingCap, setSavingCap] = useState(false);
  const [capFeedback, setCapFeedback] = useState<string | null>(null);

  // Limpiar URLs temporales de vista previa al desmontar
  useEffect(() => {
    return () => {
      if (previews.front) URL.revokeObjectURL(previews.front);
      if (previews.side) URL.revokeObjectURL(previews.side);
      if (previews.back) URL.revokeObjectURL(previews.back);
    };
  }, [previews]);

  const handleImageSelect = async (slot: AngleKey, rawFile: File | null) => {
    if (!rawFile) return;

    setCapFeedback(null);
    let finalFile = rawFile;

    if (autoRemoveBg) {
      setProcessingSlot(slot);
      try {
        // Recorta el fondo en el navegador y devuelve un Blob PNG transparente
        const transparentBlob = await removeBackground(rawFile, {
          output: { format: "image/png", quality: 0.92 },
        });
        const baseName = rawFile.name.replace(/\.[^/.]+$/, "");
        finalFile = new File([transparentBlob], `${baseName}.png`, {
          type: "image/png",
        });
      } catch (err) {
        console.error("Error quitando fondo:", err);
        setCapFeedback(
          "No se pudo quitar el fondo automáticamente; se usará la imagen original."
        );
      } finally {
        setProcessingSlot(null);
      }
    }

    const previewUrl = URL.createObjectURL(finalFile);

    setPreviews((prev) => {
      if (prev[slot]) URL.revokeObjectURL(prev[slot]!);
      return { ...prev, [slot]: previewUrl };
    });

    if (slot === "front") setFrontFile(finalFile);
    if (slot === "side") setSideFile(finalFile);
    if (slot === "back") setBackFile(finalFile);
  };

  const uploadCapImage = async (file: File, slug: string, label: string) => {
    // convertToWebp conserva el canal alfa (transparencia) al convertir a WebP
    const webpFile = await convertToWebp(file, 1400, 0.88);
    const path = `${slug}/${label}-${Date.now()}.webp`;
    const { error } = await supabase.storage
      .from("gorras")
      .upload(path, webpFile, { contentType: "image/webp", upsert: true });

    if (error) throw error;
    const { data } = supabase.storage.from("gorras").getPublicUrl(path);
    return data.publicUrl;
  };

  const handleCreateCap = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !frontFile) {
      setCapFeedback("El nombre y la foto frontal son obligatorios.");
      return;
    }

    setSavingCap(true);
    setCapFeedback(null);

    try {
      const slug = `${brand}-${name}`
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

      const frontUrl = await uploadCapImage(frontFile, slug, "frente");
      const sideUrl = sideFile
        ? await uploadCapImage(sideFile, slug, "perfil")
        : frontUrl;
      const backUrl = backFile
        ? await uploadCapImage(backFile, slug, "atras")
        : frontUrl;

      const deliveryDays = modality === "express" ? "4–7 días" : "12–16 días";

      const { error } = await supabase.from("caps").insert({
        brand: brand.trim(),
        slug,
        name: name.trim(),
        edition: edition.trim() || "Edición Seleccionada",
        price: Number(price) || 449,
        modality,
        delivery_days: deliveryDays,
        image: frontUrl,
        angles: [frontUrl, sideUrl, backUrl],
        description:
          description.trim() ||
          "Gorra seleccionada con revisión previa de calidad antes de entrega en Minatitlán, Colima.",
        in_stock: true,
      });

      if (error) throw error;

      router.push("/admin/catalogo");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Error al guardar el producto.";
      setCapFeedback(`Error: ${message}`);
    } finally {
      setSavingCap(false);
    }
  };

  const slots: {
    key: AngleKey;
    label: string;
    file: File | null;
    required?: boolean;
  }[] = [
    { key: "front", label: "1. Frente *", file: frontFile, required: true },
    { key: "side", label: "2. Perfil (opc.)", file: sideFile },
    { key: "back", label: "3. Atrás (opc.)", file: backFile },
  ];

  return (
    <div className="max-w-2xl">
      <p
        className="text-base italic text-zinc-400"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        Publicar nuevo modelo
      </p>
      <h1
        className="mt-1 text-3xl font-extrabold tracking-[-0.03em]"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Agregar Producto
      </h1>

      <form
        onSubmit={handleCreateCap}
        className="mt-6 space-y-5 rounded-[28px] border border-[#2A2A2A] bg-[#141414] p-6 sm:p-8"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-zinc-400">
              Marca *
            </label>
            <input
              type="text"
              required
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Ej. New Era, Dandy Hats, Barbas"
              className="mt-1.5 w-full rounded-2xl border border-[#2A2A2A] bg-[#080808] px-4 py-3 text-sm text-[#F4F4F0] focus:border-zinc-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-400">
              Precio final (MXN) *
            </label>
            <input
              type="number"
              required
              min={150}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-[#2A2A2A] bg-[#080808] px-4 py-3 text-sm text-[#F4F4F0] focus:border-zinc-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-400">
            Nombre del modelo *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. LA Dodgers Chrome Black"
            className="mt-1.5 w-full rounded-2xl border border-[#2A2A2A] bg-[#080808] px-4 py-3 text-sm text-[#F4F4F0] focus:border-zinc-500 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-zinc-400">
              Modalidad y tiempo de entrega *
            </label>
            <select
              value={modality}
              onChange={(e) =>
                setModality(e.target.value as "express" | "importacion")
              }
              className="mt-1.5 w-full rounded-2xl border border-[#2A2A2A] bg-[#080808] px-4 py-3 text-sm text-[#F4F4F0] focus:border-zinc-500 focus:outline-none"
            >
              <option value="express">Nacional (4–7 días hábiles)</option>
              <option value="importacion">
                Importación (12–16 días · Mejor precio)
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400">
              Silueta / Detalle corto
            </label>
            <input
              type="text"
              value={edition}
              onChange={(e) => setEdition(e.target.value)}
              placeholder="Ej. 9FORTY A-Frame · Snapback"
              className="mt-1.5 w-full rounded-2xl border border-[#2A2A2A] bg-[#080808] px-4 py-3 text-sm text-[#F4F4F0] focus:border-zinc-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-400">
            Descripción
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detalles de bordado, visera, ajuste..."
            className="mt-1.5 w-full rounded-2xl border border-[#2A2A2A] bg-[#080808] px-4 py-3 text-sm text-[#F4F4F0] focus:border-zinc-500 focus:outline-none"
          />
        </div>

        {/* Subida de fotos con recorte automático */}
        <div className="space-y-3 border-t border-[#2A2A2A] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-zinc-300">
              Fotografías de la gorra
            </p>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#2A2A2A] bg-[#080808] px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:border-zinc-600">
              <input
                type="checkbox"
                checked={autoRemoveBg}
                onChange={(e) => setAutoRemoveBg(e.target.checked)}
                className="accent-emerald-400"
              />
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              <span>Quitar fondo blanco automático</span>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {slots.map(({ key, label, file, required }) => {
              const isProcessing = processingSlot === key;
              const previewUrl = previews[key];

              return (
                <label
                  key={key}
                  className={`relative flex min-h-[160px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed bg-[#080808] p-3 text-center transition-colors ${
                    previewUrl
                      ? "border-emerald-500/40"
                      : "border-[#2A2A2A] hover:border-zinc-500"
                  }`}
                >
                  {isProcessing ? (
                    <div className="flex flex-col items-center gap-2 py-4">
                      <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
                      <span className="text-[11px] font-semibold text-emerald-300">
                        Quitando fondo...
                      </span>
                      <span className="text-[10px] text-zinc-500">
                        (1ra vez descarga modelo IA)
                      </span>
                    </div>
                  ) : previewUrl ? (
                    <>
                      <img
                        src={previewUrl}
                        alt={label}
                        className="h-24 w-full object-contain"
                      />
                      <span className="mt-2 text-xs font-semibold text-[#F4F4F0]">
                        {label}
                      </span>
                      <span className="text-[10px] text-emerald-400">
                        Clic para cambiar
                      </span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 text-zinc-400" />
                      <span className="mt-1.5 text-xs font-semibold">
                        {label}
                      </span>
                      <span className="mt-0.5 line-clamp-1 text-[10px] text-zinc-500">
                        {file ? file.name : "Elegir imagen"}
                      </span>
                    </>
                  )}

                  <input
                    type="file"
                    accept="image/*"
                    required={required && !file}
                    disabled={processingSlot !== null}
                    onChange={(e) =>
                      handleImageSelect(key, e.target.files?.[0] || null)
                    }
                    className="hidden"
                  />
                </label>
              );
            })}
          </div>
        </div>

        {capFeedback && (
          <p className="text-xs font-medium text-amber-300">{capFeedback}</p>
        )}

        <button
          type="submit"
          disabled={savingCap || processingSlot !== null}
          className="w-full rounded-[28px] bg-[#F4F4F0] py-3.5 text-sm font-bold text-[#080808] transition-colors hover:bg-white disabled:opacity-50"
        >
          {processingSlot !== null
            ? "Recortando fondo de imagen..."
            : savingCap
              ? "Optimizando fotos y guardando..."
              : "Publicar gorra en catálogo"}
        </button>
      </form>
    </div>
  );
}