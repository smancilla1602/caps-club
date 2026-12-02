import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  PackageCheck,
  ShieldCheck,
  Plane,
  Zap,
  Eye,
  UploadCloud,
  HelpCircle,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import HeroCapShowcase from "@/components/HeroCapShowcase";
import FeaturedCapsSection from "@/components/FeaturedCapsSection";
import SessionRedirect from "@/components/SessionRedirect";
import { Reveal, FaqAccordion } from "@/components/LandingInteractive";

const buyingSteps = [
  {
    icon: ShieldCheck,
    title: "1. Eliges y apartas",
    description:
      "Seleccionas tu modelo, generas tu folio único y aseguras tu pieza con solo $150 MXN.",
  },
  {
    icon: UploadCloud,
    title: "2. Subes tu comprobante aquí",
    description:
      "Realizas tu transferencia SPEI y adjuntas la captura directamente en la web, sin salir ni mandar mensajes.",
  },
  {
    icon: Eye,
    title: "3. Rastreas tu pedido en vivo",
    description:
      "En tu sección «Mis pedidos» ves cuando validamos tu pago y cada avance hasta que esté lista.",
  },
  {
    icon: PackageCheck,
    title: "4. Recibes y liquidas",
    description:
      "Inspeccionas tu gorra en mano y liquidas el saldo restante al momento de la entrega.",
  },
];

const faqs = [
  {
    q: "¿Dónde realizan las entregas?",
    a: "Operamos desde Minatitlán, Colima. Por el momento todas nuestras entregas personales —en punto medio sin costo o a domicilio— son únicamente dentro de Minatitlán y alrededores cercanos.",
  },
  {
    q: "¿Por qué la modalidad internacional tiene mejor precio?",
    a: "Porque gestionamos tu pieza directamente bajo pedido sin costos extra de inventario detenido. Si no te urge estrenarla esta semana, premiamos tu espera con un precio preferencial.",
  },
  {
    q: "¿Qué pasa después de subir mi comprobante de pago?",
    a: "Tu orden pasa a revisión y en cuanto validamos la transferencia cambia a «Apartada · Pago confirmado» dentro de tu cuenta. Nosotros te contactamos cuando tu pieza esté lista para entrega.",
  },
  {
    q: "¿Cómo funciona el pago del resto al recibir?",
    a: "Al confirmar tu apartado solo cubres $150 MXN. El saldo restante se liquida hasta el día de la entrega una vez que revises tu gorra en persona.",
  },
];

export default function HomePage() {
  return (
    <>
      <SessionRedirect />

      {/* 1. HERO SECTION */}
      <section className="mx-auto grid min-h-[calc(100svh-88px)] max-w-[1200px] items-center gap-6 px-4 pb-14 pt-10 sm:px-6 lg:grid-cols-2 lg:gap-10">
        <Reveal className="order-2 max-w-xl lg:order-1">
          <p
            className="text-lg italic text-zinc-400 sm:text-xl"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Estilo que distingue · Minatitlán, Colima
          </p>
          <h1
            className="mt-3 text-5xl font-extrabold leading-[0.92] tracking-[-0.04em] text-[#F4F4F0] sm:text-7xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Tu próxima gorra,
            <span className="block text-zinc-500">bien elegida.</span>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-zinc-400 sm:text-base">
            Aparta hoy con{" "}
            <strong className="font-semibold text-[#F4F4F0]">$150 MXN</strong>,
            sube tu comprobante en segundos dentro de la plataforma y liquida el
            resto al recibirla en persona.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/tienda"
              className="inline-flex items-center gap-2 rounded-[28px] bg-[#F4F4F0] px-6 py-3 text-sm font-bold text-[#080808] transition-all duration-200 hover:scale-[1.02] hover:bg-white active:scale-[0.98]"
            >
              Explorar catálogo <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="#como-funciona"
              className="rounded-[28px] border border-[#2A2A2A] px-6 py-3 text-sm font-semibold text-[#F4F4F0] transition-colors hover:bg-white/[0.06]"
            >
              Cómo funciona
            </Link>
          </div>
          <p className="mt-5 flex items-center gap-1.5 text-xs text-zinc-500">
            <MapPin className="h-3.5 w-3.5 text-zinc-400" />
            Entregas locales en Minatitlán, Col. · Nacional 4–7 días · Importación 12–16 días
          </p>
        </Reveal>

        <Reveal delay={150} className="order-1 lg:order-2">
          <HeroCapShowcase />
        </Reveal>
      </section>

      {/* 1.5 VITRINA EN VIVO DESDE SUPABASE */}
      <FeaturedCapsSection />

      {/* 2. PROCESO EN 4 PASOS */}
      <section
        id="como-funciona"
        className="scroll-mt-28 border-t border-[#2A2A2A] bg-[#111111] px-4 py-16 sm:px-6 sm:py-24"
      >
        <div className="mx-auto max-w-[1200px]">
          <Reveal>
            <p
              className="text-base italic text-zinc-400 sm:text-lg"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Todo dentro de tu cuenta
            </p>
            <h2
              className="mt-1 text-3xl font-extrabold tracking-[-0.03em] text-[#F4F4F0] sm:text-4xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ¿Cómo funciona tu encargo?
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {buyingSteps.map(({ icon: Icon, title, description }, index) => (
              <Reveal key={title} delay={index * 100}>
                <article className="group flex h-full flex-col justify-between rounded-[24px] border border-[#2A2A2A] bg-[#141414] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-zinc-700">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#2A2A2A] bg-[#080808] transition-colors group-hover:border-zinc-600">
                        <Icon className="h-5 w-5 text-[#F4F4F0]" />
                      </div>
                      <span className="font-mono text-xs text-zinc-500">
                        0{index + 1}
                      </span>
                    </div>
                    <h3 className="mt-6 text-base font-bold text-[#F4F4F0]">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-zinc-400">
                      {description}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. MODALIDADES DE ENTREGA */}
      <section className="border-t border-[#2A2A2A] bg-[#080808] px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-[1200px]">
          <Reveal>
            <p
              className="text-base italic text-zinc-400 sm:text-lg"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Tú eliges el ritmo de tu pedido
            </p>
            <h2
              className="mt-1 text-3xl font-extrabold tracking-[-0.03em] text-[#F4F4F0] sm:text-4xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Dos formas de recibir tu gorra
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {/* Tarjeta Nacional */}
            <Reveal delay={80}>
              <div className="h-full rounded-[28px] border border-[#2A2A2A] bg-[#141414] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-zinc-700 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2A2A] bg-[#080808] px-3.5 py-1 text-xs font-semibold text-[#F4F4F0]">
                    <Zap className="h-3.5 w-3.5 text-amber-300" />
                    Envío Nacional
                  </span>
                  <span className="font-mono text-xs font-semibold text-zinc-400">
                    4 – 7 DÍAS HÁBILES
                  </span>
                </div>

                <h3
                  className="mt-5 text-2xl font-extrabold text-[#F4F4F0]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Entrega rápida en México
                </h3>
                <p className="mt-3 text-sm leading-6 text-zinc-400">
                  Ideal si ya tienes fecha para estrenarla. Piezas gestionadas en
                  territorio nacional con despacho ágil y entrega coordinada en
                  punto medio o domicilio.
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-[#2A2A2A] pt-5 text-xs text-zinc-300 sm:text-sm">
                  <li className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-zinc-500" />
                    Tiempo estimado: 4 a 7 días hábiles tras validar apartado.
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-zinc-500" />
                    Revisión de calidad pieza por pieza antes de entregarte.
                  </li>
                </ul>
              </div>
            </Reveal>

            {/* Tarjeta Internacional */}
            <Reveal delay={180}>
              <div className="relative h-full rounded-[28px] border border-emerald-500/30 bg-[#141414] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/60 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
                    <Plane className="h-3.5 w-3.5" />
                    Importación · Mejor Precio
                  </span>
                  <span className="font-mono text-xs font-semibold text-emerald-300">
                    12 – 16 DÍAS HÁBILES
                  </span>
                </div>

                <h3
                  className="mt-5 text-2xl font-extrabold text-[#F4F4F0]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Premiamos tu espera con mejor precio
                </h3>
                <p className="mt-3 text-sm leading-6 text-zinc-400">
                  Si no tienes prisa, esta es la compra más inteligente. Traemos
                  tu gorra directamente bajo pedido internacional, trasladando el
                  ahorro logístico directo a tu precio final.
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-[#2A2A2A] pt-5 text-xs text-zinc-300 sm:text-sm">
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    Precio preferencial congelado al apartar con $150 MXN.
                  </li>
                  <li className="flex items-center gap-2">
                    <Eye className="h-4 w-4 text-emerald-400" />
                    Monitoreo paso a paso desde «Mis pedidos» hasta su llegada.
                  </li>
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. NOSOTROS Y COBERTURA LOCAL */}
      <section
        id="nosotros"
        className="border-t border-[#2A2A2A] bg-[#111111] px-4 py-16 sm:px-6 sm:py-24"
      >
        <div className="mx-auto grid max-w-[1200px] items-center gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p
              className="text-base italic text-zinc-400 sm:text-lg"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Sobre CAPS-CLUB
            </p>
            <h2
              className="mt-1 text-3xl font-extrabold tracking-[-0.03em] text-[#F4F4F0] sm:text-4xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Estilo que distingue en Minatitlán, Colima
            </h2>
            <p className="mt-4 text-sm leading-7 text-zinc-400 sm:text-base">
              Nacimos con una idea simple: acercar buenos modelos sin que
              tengas que arriesgar el 100% de tu dinero por adelantado ni lidiar
              con envíos impersonales. Cada pieza del catálogo pasa por una
              revisión previa antes de llegar a tus manos.
            </p>
            <p className="mt-3 text-sm leading-7 text-zinc-400 sm:text-base">
              Por el momento,{" "}
              <strong className="font-semibold text-[#F4F4F0]">
                nuestras entregas personales se realizan exclusivamente en
                Minatitlán, Colima
              </strong>{" "}
              (ya sea en punto medio sin costo o directo en tu domicilio), para
              que puedas revisar tu gorra en persona al liquidar.
            </p>
          </Reveal>

          <Reveal delay={140} className="lg:col-span-5">
            <div className="rounded-[28px] border border-[#2A2A2A] bg-[#141414] p-6 sm:p-7">
              <div className="flex items-center gap-2.5 text-sm font-bold text-[#F4F4F0]">
                <MapPin className="h-4 w-4 text-emerald-400" />
                Zona de cobertura actual
              </div>
              <p className="mt-2 text-xs leading-6 text-zinc-400 sm:text-sm">
                Antes de realizar tu apartado, verifica que puedas recibir tu
                pedido dentro de nuestra ruta local:
              </p>

              <div className="mt-5 space-y-3 border-t border-[#2A2A2A] pt-4 text-xs sm:text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Municipio activo</span>
                  <span className="font-semibold text-[#F4F4F0]">
                    Minatitlán, Colima
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Entrega punto medio</span>
                  <span className="font-semibold text-emerald-400">
                    Sin costo ($0)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Entrega a domicilio</span>
                  <span className="font-semibold text-[#F4F4F0]">+$40 MXN</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. PREGUNTAS FRECUENTES (ACORDEÓN INTERACTIVO) */}
      <section className="border-t border-[#2A2A2A] bg-[#080808] px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-[820px]">
          <Reveal>
            <div className="flex items-center gap-2 text-zinc-400">
              <HelpCircle className="h-4 w-4" />
              <p
                className="text-base italic sm:text-lg"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                Resolvemos tus dudas
              </p>
            </div>
            <h2
              className="mt-1 text-3xl font-extrabold tracking-[-0.03em] text-[#F4F4F0] sm:text-4xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Preguntas frecuentes
            </h2>
          </Reveal>

          <Reveal delay={100}>
            <FaqAccordion items={faqs} />
          </Reveal>

          {/* CTA FINAL */}
          <Reveal delay={150}>
            <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-[28px] border border-[#2A2A2A] bg-[#141414] p-6 text-center sm:flex-row sm:p-8 sm:text-left">
              <div>
                <h3
                  className="text-xl font-extrabold text-[#F4F4F0] sm:text-2xl"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  ¿Estás en Minatitlán y listo para elegir?
                </h3>
                <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                  Explora los modelos disponibles y aparta hoy mismo con $150 MXN.
                </p>
              </div>
              <Link
                href="/tienda"
                className="inline-flex shrink-0 items-center gap-2 rounded-[28px] bg-[#F4F4F0] px-7 py-3.5 text-sm font-bold text-[#080808] transition-all duration-200 hover:scale-[1.02] hover:bg-white active:scale-[0.98]"
              >
                Ir al catálogo <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}