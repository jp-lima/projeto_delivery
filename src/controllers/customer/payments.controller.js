import * as paymentsService from "../../services/customer/payments.service.js";

function handleError(res, error) {
  if (error.statusCode) {
    return res.status(error.statusCode).json({ error: error.message });
  }
  console.error(error);
  return res.status(500).json({ error: "Erro interno no servidor" });
}

export async function get(req, res) {
  /*
    #swagger.tags = ['Pagamentos']
    #swagger.description = 'Consulta o pagamento de um pedido.'
    #swagger.parameters['id'] = { in: 'path', type: 'string' }
  */
  try {
    const payment = await paymentsService.get({
      customerId: req.user.id,
      orderId: req.params.id,
    });
    return res.status(200).json(payment);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function simulate(req, res) {
  /*
    #swagger.tags = ['Pagamentos']
    #swagger.description = 'Simula o pagamento de um pedido.'
    #swagger.parameters['id'] = { in: 'path', type: 'string' }
  */
  try {
    const payment = await paymentsService.simulate({
      customerId: req.user.id,
      orderId: req.params.id,
    });
    return res.status(200).json(payment);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function receive(req, res) {
  /*
    #swagger.tags = ['Pagamentos']
    #swagger.description = 'Marca o pagamento como recebido (restaurante).'
    #swagger.parameters['id'] = { in: 'path', type: 'string' }
  */
  try {
    const payment = await paymentsService.receive({
      restaurantId: req.restaurantId,
      orderId: req.params.id,
    });
    return res.status(200).json(payment);
  } catch (error) {
    return handleError(res, error);
  }
}