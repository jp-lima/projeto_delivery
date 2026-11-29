import * as reviewsService from "../services/reviews.service.js";
import {
  idParamSchema,
  listRestaurantReviewsQuerySchema,
  listDriverReviewsQuerySchema,
  createReviewSchema,
} from "../validations/review.schema.js";
import { zodDetails } from "../utils/httpError.js";

function handleError(res, error) {
  if (error.statusCode) {
    return res.status(error.statusCode).json({ error: error.message });
  }
  console.error(error);
  return res.status(500).json({ error: "Erro interno no servidor" });
}

export async function listByRestaurant(req, res) {
  /*
    #swagger.tags = ['Avaliações']
    #swagger.description = 'Lista as avaliações de um restaurante.'
    #swagger.parameters['id'] = { in: 'path', type: 'string' }
    #swagger.parameters['page'] = { in: 'query', type: 'integer' }
    #swagger.parameters['limit'] = { in: 'query', type: 'integer' }
  */
  const parsedId = idParamSchema.safeParse(req.params.id);
  if (!parsedId.success) {
    return res
      .status(400)
      .json({ error: "ID inválido", details: zodDetails(parsedId.error) });
  }

  const parsedQuery = listRestaurantReviewsQuerySchema.safeParse(req.query);
  if (!parsedQuery.success) {
    return res.status(400).json({
      error: "Parâmetros inválidos",
      details: zodDetails(parsedQuery.error),
    });
  }

  try {
    const result = await reviewsService.listByRestaurant({
      restaurantId: parsedId.data,
      ...parsedQuery.data,
    });
    return res.status(200).json(result);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function listByDriver(req, res) {
  /*
    #swagger.tags = ['Avaliações']
    #swagger.description = 'Lista as avaliações de um entregador.'
    #swagger.parameters['id'] = { in: 'path', type: 'string' }
    #swagger.parameters['page'] = { in: 'query', type: 'integer' }
    #swagger.parameters['limit'] = { in: 'query', type: 'integer' }
  */
  const parsedId = idParamSchema.safeParse(req.params.id);
  if (!parsedId.success) {
    return res
      .status(400)
      .json({ error: "ID inválido", details: zodDetails(parsedId.error) });
  }

  const parsedQuery = listDriverReviewsQuerySchema.safeParse(req.query);
  if (!parsedQuery.success) {
    return res.status(400).json({
      error: "Parâmetros inválidos",
      details: zodDetails(parsedQuery.error),
    });
  }

  try {
    const result = await reviewsService.listByDriver({
      driverId: parsedId.data,
      ...parsedQuery.data,
    });
    return res.status(200).json(result);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function createForOrder(req, res) {
  /*
    #swagger.tags = ['Avaliações']
    #swagger.description = 'Cria uma avaliação para um pedido entregue.'
    #swagger.parameters['id'] = { in: 'path', type: 'string' }
    #swagger.parameters['body'] = {
      in: 'body',
      required: true,
      schema: {
        restaurant_rating: 5,
        driver_rating: 5,
        comment: 'Tudo perfeito!'
      }
    }
  */
  if (req.user?.role !== "customer") {
    return res.status(403).json({ error: "Acesso restrito a clientes" });
  }

  const parsedId = idParamSchema.safeParse(req.params.id);
  if (!parsedId.success) {
    return res
      .status(400)
      .json({ error: "ID inválido", details: zodDetails(parsedId.error) });
  }

  const parsedBody = createReviewSchema.safeParse(req.body);
  if (!parsedBody.success) {
    return res
      .status(400)
      .json({ error: "Dados inválidos", details: zodDetails(parsedBody.error) });
  }

  try {
    const review = await reviewsService.createForOrder({
      orderId: parsedId.data,
      customerId: req.user.id,
      data: parsedBody.data,
    });
    return res.status(201).json(review);
  } catch (error) {
    return handleError(res, error);
  }
}