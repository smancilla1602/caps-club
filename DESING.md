# DESIGN.md — Sistema de Diseño y Reglas de Negocio (CAPS-CLUB)

## 1. Identidad Visual ("Urban Monochromatic Gallery")
CAPS-CLUB es una plataforma de comercio electrónico editorial enfocada en gorras exclusivas. La interfaz actúa como una galería monocromática neutra para que los bordados y colores de cada gorra sean el único punto focal cromático.

* **Cero colores neón o genéricos:** Prohibido usar verdes (`#68ef3f`), azules SaaS o degradados llamativos en botones, halos o indicadores.
* **Paleta Oficial:**
  * **Lienzo Principal (Obsidian Black):** `#080808`
  * **Superficies Elevadas / Cards / Navbar (Grafito):** `#141414` (con transparencia `/90` y `backdrop-blur-xl` en elementos flotantes)
  * **Bordes Sutiles:** `#2A2A2A` (`border-[#2A2A2A]`)
  * **Acento Primario / CTAs / Texto Principal (Blanco Hueso):** `#F4F4F0`
  * **Texto Secundario:** `zinc-400` (`#A1A1AA`) y `zinc-500` (`#71717A`)
  * **Bandas de Contraste Claro (Secciones informativas):** Fondo `#FFFFFF` con texto `#111111` y tarjetas `bg-zinc-50 border-zinc-200`.

---

## 2. Tipografía y Jerarquía
Configurada en `app/layout.tsx` mediante `next/font/google`:

* **Display / Títulos (`--font-display` — `Syne`):**
  * Pesos: `700`, `800`.
  * Estilo: En minúsculas/oración normal (sin `uppercase` forzado), interlineado comprimido (`leading-[0.88]` a `leading-[0.92]`) y tracking cerrado (`tracking-[-0.014em]`).
* **UI / Cuerpo (`--font-sans` — `Plus Jakarta Sans`):**
  * Pesos: `400`, `500`, `600`, `700`.
  * Uso: Navegación, descripciones, precios, etiquetas y formularios.
* **Acentos Editoriales (`--font-serif` — `Instrument Serif`):**
  * Peso: `400` (`italic`).
  * Uso: Etiquetas de sección, subtítulos editoriales y detalles de curaduría.

---

## 3. Componentes y Patrones de Interfaz

### Botones e Indicadores
* **Forma Píldora (`rounded-[28px]` o `rounded-full`):** Todos los botones principales, secundarios y selectores usan bordes completamente redondeados.
* **CTA Primario:** Fondo `#F4F4F0`, texto `#080808` (`font-semibold`), hover `bg-white`, micro-interacción `active:scale-[0.98]`.
* **CTA Secundario:** Fondo transparente, borde `border-white/75`, texto blanco, hover `bg-white/10`.
* **Controles Segmentados (Tabs / Filtros / Ángulos):** Contenedor `bg-[#141414]/90 border-[#2A2A2A] rounded-full p-1.5` con píldora activa deslizante en `#F4F4F0` y texto `#080808` usando física suave (`cubic-bezier(0.22, 1, 0.36, 1)`).

### Layout y Estructura (`Next.js App Router`)
* **`app/layout.tsx`:** Define el esqueleto persistente (`bg-[#080808]`, tipografías y `<Navbar />` flotante arriba) envolviendo `<main>{children}</main>`.
* **`components/navbar.tsx`:** Barra flotante sticky (`max-w-[1200px]`), sin etiquetas extra junto al logo `caps-club`. Enlaces internos usan rutas absolutas (`/` , `/tienda`, `/#como-funciona`).
* **Contenedor Estándar:** `mx-auto max-w-[1200px] px-4 sm:px-6`.

---

## 4. Reglas de Negocio (Lógica Obligatoria en Todo el Flujo)
Cualquier pantalla de catálogo (`/tienda`), detalle de producto (`/gorra/[slug]`), checkout o seguimiento (`/pedido/[folio]`) debe respetar estas reglas:

1. **Modelo de Apartado:**
   * No hay pasarela de tarjeta; el cliente aparta mediante **transferencia directa (CLABE) de $150 MXN**.
   * El saldo restante (`Precio Total - $150 MXN`) se liquida **contra entrega** al revisar la pieza.
2. **Presentación del Producto:**
   * Todas las gorras incluyen **caja protectora rígida** sin costo adicional.
   * Precios base a partir de **$399 MXN**.
3. **Modalidades de Disponibilidad y Tiempos:**
   * **Entrega Express / Rápida:** `3–4 días` (stock local / inmediato).
   * **Importación / Sobre Pedido:** `7–12 días`.
4. **Opciones de Entrega y Costos:**
   * **Punto medio:** Gratis (`$0 MXN`).
   * **Envío a domicilio:** `+$40 MXN` sobre el total del pedido.
5. **Flujo de Pedido:**
   * Selección de modelo + modalidad de entrega $\rightarrow$ Generación de folio único + datos CLABE $\rightarrow$ Subida de comprobante de transferencia ($150 MXN) $\rightarrow$ Notificación por WhatsApp para entrega y liquidación.