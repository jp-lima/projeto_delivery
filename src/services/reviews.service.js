import { randomUUID } from "crypto";
import { prisma } from "../lib/prisma.js";
import { httpError } from "../utils/httpError.js";

// GET /restaurants/:id/reviews
export async function listByRestaurant({ restaurantId, page, limit }) {
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: { id: true },
  });

  if (!restaurant) {
    throw httpError(404, "Restaurante não encontrado");
  }

  const where = { restaurantId };

  const [reviews, total, aggregate] = await Promise.all([
    prisma.review.findMany({
      where,
      include: {
        customer: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.review.count({ where }),
    prisma.review.aggregate({
      where,
      _avg: { restaurantRating: true },
    }),
  ]);

  const averageRating =
    aggregate._avg.restaurantRating !== null
      ? Number(aggregate._avg.restaurantRating.toFixed(2))
      : 0;

  return {
    data: reviews.map((review) => ({
      id: review.id,
      order_id: review.orderId,
      customer_name: review.customer?.name ?? null,
      restaurant_rating: review.restaurantRating,
      driver_rating: review.driverRating,
      comment: review.comment,
      created_at: review.createdAt,
    })),
    average_rating: averageRating,
    total,
  };
}

// GET /drivers/:id/reviews
export async function listByDriver({ driverId, page, limit }) {
  const driver = await prisma.deliveryDriver.findUnique({
    where: { id: driverId },
    select: { id: true },
  });

  if (!driver) {
    throw httpError(404, "Entregador não encontrado");
  }

  const where = {
    driverId,
    driverRating: { not: null },
  };

  const [reviews, total, aggregate] = await Promise.all([
    prisma.review.findMany({
      where,
      include: {
        customer: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.review.count({ where }),
    prisma.review.aggregate({
      where,
      _avg: { driverRating: true },
    }),
  ]);

  const averageRating =
    aggregate._avg.driverRating !== null
      ? Number(aggregate._avg.driverRating.toFixed(2))
      : 0;

  return {
    data: reviews.map((review) => ({
      id: review.id,
      customer_name: review.customer?.name ?? null,
      driver_rating: review.driverRating,
      comment: review.comment,
      created_at: review.createdAt,
    })),
    average_rating: averageRating,
    total,
  };
}

// POST /orders/:id/reviews
export async function createForOrder({ orderId, customerId, data }) {
  const { restaurant_rating, driver_rating, comment } = data;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      review: { select: { id: true } },
    },
  });

  if (!order) {
    throw httpError(404, "Pedido não encontrado");
  }

  if (order.customerId !== customerId) {
    throw httpError(403, "Você só pode avaliar seus próprios pedidos");
  }

  if (order.status !== "DELIVERED") {
    throw httpError(400, "Só é possível avaliar pedidos entregues");
  }

  if (order.review) {
    throw httpError(409, "Este pedido já foi avaliado");
  }

  if (driver_rating != null && !order.driverId) {
    throw httpError(400, "Este pedido não possui entregador para avaliar");
  }

  try {
    const review = await prisma.review.create({
      data: {
        id: randomUUID(),
        orderId: order.id,
        customerId,
        restaurantId: order.restaurantId,
        driverId: order.driverId,
        restaurantRating: restaurant_rating,
        driverRating: driver_rating ?? null,
        comment: comment && comment.length > 0 ? comment : null,
      },
    });

    return {
      id: review.id,
      order_id: review.orderId,
      customer_id: review.customerId,
      restaurant_id: review.restaurantId,
      driver_id: review.driverId,
      restaurant_rating: review.restaurantRating,
      driver_rating: review.driverRating,
      comment: review.comment,
      created_at: review.createdAt,
    };
  } catch (error) {
    if (error?.code === "P2002") {
      throw httpError(409, "Este pedido já foi avaliado");
    }
    throw error;
  }
}
