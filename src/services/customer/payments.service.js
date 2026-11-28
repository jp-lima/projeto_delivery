import { prisma } from "../../lib/prisma.js";
import { httpError } from "../../utils/httpError.js";

function formatPayment(payment) {
  return {
    id: payment.id,
    order_id: payment.orderId,
    method: payment.method,
    amount: Number(payment.amount),
    status: payment.status,
    paid_at: payment.paidAt,
    created_at: payment.createdAt,
    updated_at: payment.updatedAt,
  };
}

async function findCustomerPayment({ customerId, orderId }) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, customerId },
    include: { payment: true },
  });

  if (!order) throw httpError(404, "Pedido não encontrado");
  if (!order.payment) throw httpError(404, "Pagamento não encontrado");

  return { order, payment: order.payment };
}

export async function get({ customerId, orderId }) {
  const { payment } = await findCustomerPayment({ customerId, orderId });
  return formatPayment(payment);
}

export async function simulate({ customerId, orderId }) {
  const { order, payment } = await findCustomerPayment({ customerId, orderId });

  if (payment.method === "cash") {
    throw httpError(
      400,
      "Pagamento em dinheiro deve ser confirmado pelo restaurante",
    );
  }
  if (["CANCELLED", "REJECTED"].includes(order.status)) {
    throw httpError(400, "Não é possível pagar um pedido cancelado ou recusado");
  }
  if (payment.status === "paid") return formatPayment(payment);
  if (payment.status !== "pending") {
    throw httpError(400, "Pagamento não pode ser simulado neste status");
  }

  const updated = await prisma.payment.update({
    where: { id: payment.id },
    data: { status: "paid", paidAt: new Date() },
  });

  return { ...formatPayment(updated), simulated: true };
}

export async function receive({ restaurantId, orderId }) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, restaurantId },
    include: { payment: true },
  });

  if (!order) throw httpError(404, "Pedido não encontrado");
  if (!order.payment) throw httpError(404, "Pagamento não encontrado");
  if (order.payment.method !== "cash") {
    throw httpError(400, "Somente pagamentos em dinheiro podem ser recebidos");
  }
  if (["CANCELLED", "REJECTED"].includes(order.status)) {
    throw httpError(400, "Não é possível receber pagamento de pedido cancelado ou recusado");
  }
  if (order.payment.status === "paid") return formatPayment(order.payment);
  if (order.payment.status !== "pending") {
    throw httpError(400, "Pagamento não pode ser recebido neste status");
  }

  const updated = await prisma.payment.update({
    where: { id: order.payment.id },
    data: { status: "paid", paidAt: new Date() },
  });

  return formatPayment(updated);
}
