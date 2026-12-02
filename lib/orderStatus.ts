export type OrderStatusKey =
  | "pendiente_pago"
  | "pedido_realizado"
  | "en_transito"
  | "entrega_local"
  | "entregada";

export interface OrderStepInfo {
  key: OrderStatusKey;
  stepNumber: number;
  adminLabel: string; // Corto para el dropdown del admin
  clientTitle: string; // Título limpio para el cliente
  clientDescription: string; // Explicación detallada en su línea de progreso
}

export const ORDER_STEPS: OrderStepInfo[] = [
  {
    key: "pendiente_pago",
    stepNumber: 1,
    adminLabel: "1. Validando pago",
    clientTitle: "Validando pago",
    clientDescription:
      "Estamos revisando tu comprobante de $150 MXN con el concepto de tu folio.",
  },
  {
    key: "pedido_realizado",
    stepNumber: 2,
    adminLabel: "2. Pedido realizado",
    clientTitle: "Pago verificado · Pedido realizado",
    clientDescription:
      "¡Anticipo confirmado! Ya solicitamos y aseguramos tu gorra.",
  },
  {
    key: "en_transito",
    stepNumber: 3,
    adminLabel: "3. En tránsito",
    clientTitle: "En tránsito",
    clientDescription:
      "Tu pieza viene en camino hacia Minatitlán, Colima.",
  },
  {
    key: "entrega_local",
    stepNumber: 4,
    adminLabel: "4. Entrega local",
    clientTitle: "Lista para entrega local",
    clientDescription:
      "Tu gorra ya está en Minatitlán y pasó revisión. Listos para entregártela y liquidar.",
  },
  {
    key: "entregada",
    stepNumber: 5,
    adminLabel: "5. Entregada",
    clientTitle: "Entregada y liquidada",
    clientDescription:
      "¡Gracias por tu compra! Pedido completado con éxito.",
  },
];

// Compatibilidad por si tienes órdenes anteriores con estatus 'apartada' o 'en_camino'
export function normalizeOrderStatus(rawStatus: string): OrderStatusKey {
  if (rawStatus === "apartada") return "pedido_realizado";
  if (rawStatus === "en_camino") return "en_transito";
  const found = ORDER_STEPS.find((s) => s.key === rawStatus);
  return found ? found.key : "pendiente_pago";
}