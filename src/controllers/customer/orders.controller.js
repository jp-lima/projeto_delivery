import * as ordersService from "../../services/customer/orders.service.js";
import {
  listOrdersQuerySchema,
  createOrderSchema,
  updateOrderStatusSchema,
  cancelOrderSchema,
} from "../../validations/order.schema.js";
import { zodDetails } from "../../utils/httpError.js";

function handleError(res, error) {
  if (error.statusCode) {
    return res.status(error.statusCode).json({ error: error.message });
  }
  console.error(error);
  return res.status(500).json({ error: "Erro interno no servidor" });
}

export async function list(req, res) {
  /* #swagger.tags = ['Pedidos'] */
  const parsed = listOrdersQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Parâmetros inválidos",
      details: zodDetails(parsed.error),
    });
  }

  try {
    const result = await ordersService.list({
      customerId: req.user.id,
      filters: parsed.data,
    });
    return res.status(200).json(result);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function create(req, res) {
  /* #swagger.tags = ['Pedidos'] */
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Itens inválidos ou restaurante fechado",
      details: zodDetails(parsed.error),
    });
  }

  try {
    const order = await ordersService.create({
      customerId: req.user.id,
      data: parsed.data,
    });
    return res.status(201).json(order);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function get(req, res) {
  /* #swagger.tags = ['Pedidos'] */
  try {
    const order = await ordersService.get({
      customerId: req.user.id,
      orderId: req.params.id,
    });
    return res.status(200).json(order);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function updateStatus(req, res) {
  /* #swagger.tags = ['Pedidos'] */
  const parsed = updateOrderStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Dados inválidos",
      details: zodDetails(parsed.error),
    });
  }

  try {
    const order = await ordersService.updateStatus({
      customerId: req.user.id,
      restaurantId: req.restaurantId,
      actorRole: req.user.role,
      orderId: req.params.id,
      status: parsed.data.status,
      reason: parsed.data.reason,
    });
    return res.status(200).json(order);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function cancel(req, res) {
  /* #swagger.tags = ['Pedidos'] */
  const parsed = cancelOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Dados inválidos",
      details: zodDetails(parsed.error),
    });
  }

  try {
    const order = await ordersService.cancel({
      customerId: req.user.id,
      orderId: req.params.id,
      cancellationReason: parsed.data.cancellation_reason,
    });
    return res.status(200).json(order);
  } catch (error) {
    return handleError(res, error);
  }
}