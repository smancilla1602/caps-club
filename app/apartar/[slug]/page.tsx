"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  ShieldCheck,
  UploadCloud,
  CheckCircle2,
  MapPin,
  ArrowUpRight,
  FileText,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { convertToWebp } from "@/lib/imageToWebp";

const APARTADO_AMOUNT = 150;

const CLABE_DATA = {
  banco: "STP / Mercado Pago / Nu",
  beneficiario: "CAPS-CLUB MX",
  clabe: "012180015000000000",
};

type CapCheckout = {
  id: string;
  brand: string;
  slug: string;
  name: string;
  price: number;
  modality: "express" | "importacion";
  delivery_days: string;
  image: string;
};

function ApartarContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const slug = typeof params.slug === "string" ? params.slug : "";
  const deliveryParam =
    searchParams.get("entrega") === "domicilio" ? "domicilio" : "punto-medio";

  const [cap, setCap] = useState<CapCheckout | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [loadingPage, setLoadingPage] = useState(true);

  const [customerName, setCustomerName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryType, setDeliveryType] = useState<"punto-medio" | "domicilio">(
    deliveryParam
  );

  const [savingOrder, setSavingOrder] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [folio, setFolio] = useState("");
  const [copiedClabe, setCopiedClabe] = useState(false);
  const [copiedConcept, setCopiedConcept] = useState(false);

  // Estados para subida y vista previa de comprobante
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState<string | null>(null);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [receiptUploaded, setReceiptUploaded] = useState(false);
  const [receiptError, setReceiptError] = useState("");

  useEffect(() => {
    const init = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        router.replace(
          `/login?redirect=${encodeURIComponent(
            `/apartar/${slug}?entrega=${deliveryParam}`
          )}`
        );
        return;
      }

      setUserId(session.user.id);
      const savedName = session.user.user_metadata?.full_name;
      if (savedName) setCustomerName(savedName);

      if (slug) {
        const { data: capData } = await supabase
          .from("caps")
          .select("id, brand, slug, name, price, modality, delivery_days, image")
          .eq("slug", slug)
          .single();

        setCap(capData || null);
      }

      setLoadingPage(false);
    };

    init();
  }, [router, slug, deliveryParam]);

  // Limpiar URL temporal de vista previa al cambiar archivo
  useEffect(() => {
    if (!receiptFile || !receiptFile.type.startsWith("image/")) {
      setReceiptPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(receiptFile);
    setReceiptPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [receiptFile]);

  if (loadingPage) {
    return (
      <div className="py-24 text-center text-sm text-zinc-400">
        Preparando tu apartado...
      </div>
    );
  }

  if (!cap) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-[1200px] flex-col items-center justify-center px-4 text-center">
        <h1
          className="text-2xl font-extrabold text-[#F4F4F0]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          No encontramos esa gorra
        </h1>
        <Link
          href="/tienda"
          className="mt-5 rounded-[28px] bg-[#F4F4F0] px-6 py-3 text-sm font-semibold text-[#080808]"
        >
          Volver al catálogo
        </Link>
      </section>
    );
  }

  const shippingCost = deliveryType === "domicilio" ? 40 : 0;
  const totalWithShipping = cap.price + shippingCost;
  const remainingOnDelivery = totalWithShipping - APARTADO_AMOUNT;

  const handleConfirmApartado = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    setSavingOrder(true);
    setErrorMsg("");

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const generatedFolio = `CC-${randomCode}`;

    const { data: insertedOrder, error } = await supabase
      .from("orders")
      .insert({
        folio: generatedFolio,
        user_id: userId,
        cap_slug: cap.slug,
        cap_name: cap.name,
        cap_price: cap.price,
        customer_name: customerName,
        whatsapp,
        delivery_type: deliveryType,
        address: deliveryType === "domicilio" ? address : null,
        shipping_cost: shippingCost,
        apartado_amount: APARTADO_AMOUNT,
        remaining_amount: remainingOnDelivery,
        status: "pendiente_pago",
      })
      .select("id")
      .single();

    if (error || !insertedOrder) {
      setErrorMsg("No pudimos registrar tu apartado. Intenta de nuevo.");
      setSavingOrder(false);
      return;
    }

    setOrderId(insertedOrder.id);
    setFolio(generatedFolio);
    setIsConfirmed(true);
    setSavingOrder(false);
  };

  const handleCopyClabe = () => {
    navigator.clipboard.writeText(CLABE_DATA.clabe);
    setCopiedClabe(true);
    setTimeout(() => setCopiedClabe(false), 2500);
  };

  const handleCopyConcept = () => {
    navigator.clipboard.writeText(folio);
    setCopiedConcept(true);
    setTimeout(() => setCopiedConcept(false), 2500);
  };

  const handleUploadReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiptFile || !orderId || !userId) return;

    setUploadingReceipt(true);
    setReceiptError("");

    try {
      const optimizedFile = await convertToWebp(receiptFile, 1200, 0.82);
      const ext = optimizedFile.name.split(".").pop() || "webp";
      const filePath = `${userId}/${folio}-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("comprobantes")
        .upload(filePath, optimizedFile, {
          contentType: optimizedFile.type,
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from("comprobantes")
        .getPublicUrl(filePath);

      const { data: updatedRows, error: updateError } = await supabase
        .from("orders")
        .update({ receipt_url: publicData.publicUrl })
        .eq("id", orderId)
        .select("id");

      if (updateError || !updatedRows || updatedRows.length === 0) {
        throw new Error("No se pudo vincular el comprobante a la orden.");
      }

      setReceiptUploaded(true);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "No pudimos subir tu comprobante. Intenta de nuevo.";
      setReceiptError(msg);
    } finally {
      setUploadingReceipt(false);
    }
  };

  return (
    <section className="mx-auto max-w-[960px] px-3 pb-24 pt-6 sm:px-6 sm:pt-10">
      <Link
        href={`/gorra/${cap.slug}`}
        className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 transition-colors hover:text-[#F4F4F0] sm:text-sm"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a la gorra
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {!isConfirmed ? (
            <form
              onSubmit={handleConfirmApartado}
              className="rounded-[28px] border border-[#2A2A2A] bg-[#141414] p-5 sm:p-7"
            >
              <p
                className="text-base italic text-zinc-400"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                Paso 1 de 2 · Reserva tu pieza
              </p>
              <h1
                className="mt-0.5 text-2xl font-extrabold text-[#F4F4F0] sm:text-3xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                datos para tu apartado
              </h1>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400">
                    Nombre completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ej. Carlos Mendoza"
                    className="mt-1.5 w-full rounded-2xl border border-[#2A2A2A] bg-[#080808] px-4 py-3 text-sm text-[#F4F4F0] placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400">
                    Teléfono de contacto (10 dígitos) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="Ej. 312 123 4567"
                    className="mt-1.5 w-full rounded-2xl border border-[#2A2A2A] bg-[#080808] px-4 py-3 text-sm text-[#F4F4F0] placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400">
                    Entrega en Minatitlán, Colima
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setDeliveryType("punto-medio")}
                      className={`rounded-2xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all ${
                        deliveryType === "punto-medio"
                          ? "border-[#F4F4F0] bg-[#080808] text-[#F4F4F0]"
                          : "border-[#2A2A2A] bg-[#080808]/50 text-zinc-400"
                      }`}
                    >
                      Punto medio · Gratis
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryType("domicilio")}
                      className={`rounded-2xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all ${
                        deliveryType === "domicilio"
                          ? "border-[#F4F4F0] bg-[#080808] text-[#F4F4F0]"
                          : "border-[#2A2A2A] bg-[#080808]/50 text-zinc-400"
                      }`}
                    >
                      Domicilio · +$40 MXN
                    </button>
                  </div>
                </div>

                {deliveryType === "domicilio" && (
                  <div>
                    <label className="block text-xs font-medium text-zinc-400">
                      Dirección en Minatitlán, Colima *
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Calle, número, colonia y referencias..."
                      className="mt-1.5 w-full rounded-2xl border border-[#2A2A2A] bg-[#080808] px-4 py-3 text-sm text-[#F4F4F0] placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {errorMsg && (
                <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={savingOrder}
                className="mt-6 w-full rounded-[28px] bg-[#F4F4F0] py-4 text-sm font-bold text-[#080808] transition-all hover:bg-white active:scale-[0.98] disabled:opacity-50"
              >
                {savingOrder
                  ? "Generando folio..."
                  : "Generar folio y continuar al pago ($150 MXN)"}
              </button>
            </form>
          ) : (
            <div className="rounded-[28px] border border-[#2A2A2A] bg-[#141414] p-5 sm:p-7">
              <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2A2A] bg-[#080808] px-3 py-1 text-xs font-semibold text-[#F4F4F0]">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    Folio generado
                  </span>
                  <h2
                    className="mt-2 text-3xl font-extrabold tracking-tight text-[#F4F4F0]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {folio}
                  </h2>
                </div>
                <div className="text-right">
                  <p className="text-xs text-zinc-400">Transfiere hoy</p>
                  <p className="text-2xl font-extrabold text-[#F4F4F0]">
                    $150 MXN
                  </p>
                </div>
              </div>

              {/* Datos SPEI + Concepto obligatorio */}
              <div className="mt-5 space-y-3 rounded-2xl border border-[#2A2A2A] bg-[#080808] p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Banco</span>
                  <span className="font-semibold text-[#F4F4F0]">
                    {CLABE_DATA.banco}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Beneficiario</span>
                  <span className="font-semibold text-[#F4F4F0]">
                    {CLABE_DATA.beneficiario}
                  </span>
                </div>

                {/* CLABE */}
                <div className="flex items-center justify-between border-t border-[#2A2A2A] pt-3">
                  <div>
                    <p className="text-xs text-zinc-400">CLABE Interbancaria</p>
                    <p className="font-mono text-sm font-bold tracking-wider text-[#F4F4F0]">
                      {CLABE_DATA.clabe}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyClabe}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2A2A] bg-[#141414] px-3.5 py-1.5 text-xs font-semibold text-[#F4F4F0] hover:bg-white/[0.08]"
                  >
                    {copiedClabe ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        Copiada
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copiar
                      </>
                    )}
                  </button>
                </div>

                {/* CONCEPTO DE TRANSFERENCIA */}
                <div className="flex items-center justify-between rounded-xl border border-amber-400/30 bg-amber-400/10 px-3.5 py-2.5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                      Concepto de transferencia *
                    </p>
                    <p className="font-mono text-base font-extrabold tracking-wider text-[#F4F4F0]">
                      {folio}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyConcept}
                    className="inline-flex items-center gap-1.5 rounded-full bg-amber-300 px-3.5 py-1.5 text-xs font-bold text-[#080808] hover:bg-amber-200"
                  >
                    {copiedConcept ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copiar concepto
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Subida directa de comprobante con vista previa */}
              {!receiptUploaded ? (
                <form onSubmit={handleUploadReceipt} className="mt-5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Paso 2 de 2 · Adjunta tu comprobante aquí
                  </label>

                  {!receiptFile ? (
                    <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#2A2A2A] bg-[#080808] p-6 text-center transition-colors hover:border-zinc-500">
                      <UploadCloud className="h-6 w-6 text-zinc-400" />
                      <span className="mt-2 text-xs font-semibold text-[#F4F4F0] sm:text-sm">
                        Selecciona captura de pantalla o PDF
                      </span>
                      <span className="mt-1 text-[11px] text-zinc-500">
                        Se optimiza automáticamente a WebP ligero
                      </span>
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        required
                        onChange={(e) =>
                          setReceiptFile(e.target.files?.[0] || null)
                        }
                        className="hidden"
                      />
                    </label>
                  ) : (
                    <div className="mt-2 rounded-2xl border border-[#2A2A2A] bg-[#080808] p-3">
                      <div className="flex items-center justify-between gap-2 pb-2">
                        <span className="truncate text-xs font-medium text-zinc-300">
                          {receiptFile.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => setReceiptFile(null)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#2A2A2A] px-2.5 py-1 text-[11px] text-zinc-400 hover:text-white"
                        >
                          <X className="h-3 w-3" /> Cambiar
                        </button>
                      </div>

                      {receiptPreviewUrl ? (
                        <div className="overflow-hidden rounded-xl border border-[#2A2A2A] bg-[#141414]">
                          <img
                            src={receiptPreviewUrl}
                            alt="Vista previa del comprobante"
                            className="max-h-64 w-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 rounded-xl border border-[#2A2A2A] bg-[#141414] p-4 text-xs text-zinc-300">
                          <FileText className="h-5 w-5 text-emerald-400" />
                          Archivo PDF listo para enviar
                        </div>
                      )}
                    </div>
                  )}

                  {receiptError && (
                    <p className="mt-2 text-xs text-red-400">{receiptError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={!receiptFile || uploadingReceipt}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-[28px] bg-[#F4F4F0] py-4 text-sm font-bold text-[#080808] transition-all hover:bg-white disabled:opacity-50"
                  >
                    {uploadingReceipt
                      ? "Optimizando y enviando comprobante..."
                      : "Enviar comprobante y finalizar"}
                  </button>
                </form>
              ) : (
                <div className="mt-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-400" />
                  <h3 className="mt-2 text-base font-bold text-[#F4F4F0]">
                    ¡Comprobante recibido!
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-zinc-300">
                    Tu pago está en validación. Puedes seguir el avance en
                    tiempo real desde tu cuenta.
                  </p>
                  <Link
                    href="/mis-pedidos"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F0] px-5 py-2.5 text-xs font-bold text-[#080808] hover:bg-white"
                  >
                    Ir a Mis pedidos <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}

              {!receiptUploaded && (
                <Link
                  href="/mis-pedidos"
                  className="mt-4 block text-center text-xs font-semibold text-zinc-400 underline-offset-4 hover:text-[#F4F4F0] hover:underline"
                >
                  Subir comprobante más tarde desde Mis pedidos
                </Link>
              )}
            </div>
          )}
        </div>

        {/* COLUMNA RESUMEN (5 cols) */}
        <div className="lg:col-span-5">
          <div className="rounded-[28px] border border-[#2A2A2A] bg-[#141414] p-5 sm:p-6">
            <div className="flex items-center gap-4 border-b border-[#2A2A2A] pb-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#080808] p-2">
                <img
                  src={cap.image}
                  alt={cap.name}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-500">
                  {cap.brand}
                </p>
                <h2
                  className="text-base font-bold text-[#F4F4F0]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {cap.name}
                </h2>
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-zinc-400">
                  <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                  Minatitlán, Colima
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-zinc-400">
                <span>Precio pieza</span>
                <span>${cap.price} MXN</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>
                  Entrega (
                  {deliveryType === "domicilio" ? "Domicilio" : "Punto medio"})
                </span>
                <span>
                  {shippingCost === 0 ? "Gratis" : `$${shippingCost} MXN`}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#2A2A2A] pt-2.5 font-semibold text-[#F4F4F0]">
                <span>Apartas hoy</span>
                <span>$150 MXN</span>
              </div>
              <div className="flex justify-between text-zinc-300">
                <span>Liquidas al recibir</span>
                <span className="font-bold">${remainingOnDelivery} MXN</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ApartarPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-zinc-400">Cargando checkout...</div>
      }
    >
      <ApartarContent />
    </Suspense>
  );
}