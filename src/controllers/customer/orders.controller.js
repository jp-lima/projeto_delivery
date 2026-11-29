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
  /*
    #swagger.tags = ['Pedidos']
    #swagger.description = 'Lista os pedidos do cliente com filtros.'
    #swagger.parameters['status'] = { in: 'query', type: 'string' }
    #swagger.parameters['start_date'] = { in: 'query', type: 'string' }
    #swagger.parameters['end_date'] = { in: 'query', type: 'string' }
    #swagger.parameters['page'] = { in: 'query', type: 'integer' }
    #swagger.parameters['limit'] = { in: 'query', type: 'integer' }
  */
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
  /*
    #swagger.tags = ['Pedidos']
    #swagger.description = 'Cria um novo pedido em um restaurante.'
    #swagger.parameters['body'] = {
      in: 'body',
      required: true,
      schema: {
        restaurant_id: "123e4567-e89b-12d3-a456-426614174000",
        address_id: "123e4567-e89b-12d3-a456-426614174001",
        items: [
          {
            menu_item_id: "123e4567-e89b-12d3-a456-426614174002",
            quantity: 2
          }
        ],
        payment_method: "pix",
        notes: "Sem cebola",
        discount: 0
      }
    }
  */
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
  /*
    #swagger.tags = ['Pedidos']
    #swagger.description = 'Retorna os detalhes de um pedido.'
    #swagger.parameters['id'] = { in: 'path', type: 'string' }
  */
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
  /*
    #swagger.tags = ['Pedidos']
    #swagger.description = 'Atualiza o status de um pedido.'
    #swagger.parameters['id'] = { in: 'path', type: 'string' }
    #swagger.parameters['body'] = {
      in: 'body',
      required: true,
      schema: {
        status: "ACCEPTED",
        reason: "Pedido aceito pelo restaurante"
      }
    }
  */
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
  /*
    #swagger.tags = ['Pedidos']
    #swagger.description = 'Cancela um pedido do cliente.'
    #swagger.parameters['id'] = { in: 'path', type: 'string' }
    #swagger.parameters['body'] = {
      in: 'body',
      required: true,
      schema: {
        cancellation_reason: "Desisti do pedido"
      }
    }
  */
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