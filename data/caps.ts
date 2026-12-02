export interface CapProduct {
  id: string;
  brand: string;
  slug: string;
  name: string;
  edition: string;
  price: number;
  modality: "express" | "importacion";
  deliveryDays: string;
  image: string;
  angles: string[];
  description: string;
}

export const CAPS_CATALOG: CapProduct[] = [
  {
    id: "1",
    brand: "Dandy Hats",
    slug: "dandy-fuerza",
    name: "Dandy Hats — Fuerza",
    edition: "Edición Curada · Caja Rígida",
    price: 449,
    modality: "express",
    deliveryDays: "3–4 días",
    image: "/caps/dandy/dandy-fuerza/frente.webp",
    angles: [
      "/caps/dandy/dandy-fuerza/frente.webp",
      "/caps/dandy/dandy-fuerza/perfil.webp",
      "/caps/dandy/dandy-fuerza/atras.webp",
    ],
    description:
      "Corona estructurada de alta densidad con bordado frontal en relieve. Incluye caja rígida protectora CAPS-CLUB y certificado de revisión.",
  },
  {
    id: "2",
    brand: "New Era",
    slug: "la-dodgers-bone-chrome",
    name: "LA Dodgers Bone & Chrome",
    edition: "9FORTY A-Frame · Parche Lateral",
    price: 399,
    modality: "express",
    deliveryDays: "3–4 días",
    image: "/gorras/gorra-hero-atras.webp",
    angles: [
      "/caps/new-era/la-dodgers-bone-chrome/frente.webp",
      "/caps/new-era/la-dodgers-bone-chrome/perfil.webp",
      "/caps/new-era/la-dodgers-bone-chrome/atras.webp",
    ],
    description:
      "Silueta A-Frame en tono hueso con visera curva y parche conmemorativo lateral. Ajuste snapback clásico.",
  },
  {
    id: "3",
    brand: "Barbas Hats",
    slug: "barbas-chrome-stars",
    name: "Barbas Chrome Stars",
    edition: "Importación · Undervisor Gris",
    price: 499,
    modality: "importacion",
    deliveryDays: "7–12 días",
    image: "/caps/barbas/barbas-chrome-stars/frente.webp",
    angles: [
      "/caps/barbas/barbas-chrome-stars/frente.webp",
      "/caps/barbas/barbas-chrome-stars/perfil.webp",
      "/caps/barbas/barbas-chrome-stars/atras.webp",
    ],
    description:
      "Pieza de importación bajo pedido con aplicaciones metálicas y undervisor gris clásico. Se envía en caja rígida.",
  },
  {
    id: "4",
    brand: "New Era",
    slug: "ny-yankees-obsidian",
    name: "NY Yankees Obsidian",
    edition: "59FIFTY · Bordado 3D",
    price: 479,
    modality: "importacion",
    deliveryDays: "7–12 días",
    image: "/caps/new-era/ny-yankees-obsidian/frente.webp",
    angles: [
      "/caps/new-era/ny-yankees-obsidian/frente.webp",
      "/caps/new-era/ny-yankees-obsidian/perfil.webp",
      "/caps/new-era/ny-yankees-obsidian/atras.webp",
    ],
    description:
      "Acabado monocromático negro obsidiana con bordado tonal en alto relieve. Disponible bajo modalidad de importación.",
  },
];

// Función auxiliar para buscar una gorra por su URL (slug)
export function getCapBySlug(slug: string): CapProduct | undefined {
  return CAPS_CATALOG.find((cap) => cap.slug === slug);
}