import * as addressesService from "../../services/customer/addresses.service.js";
import { addressSchema } from "../../validations/address.schema.js";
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
    #swagger.tags = ['Endereços']
    #swagger.description = 'Lista os endereços do usuário autenticado.'
  */
  try {
    const result = await addressesService.list(req.user.id);
    return res.status(200).json(result);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function create(req, res) {
  /*
    #swagger.tags = ['Endereços']
    #swagger.description = 'Cadastra um novo endereço.'
    #swagger.parameters['body'] = {
      in: 'body',
      required: true,
      schema: {
        street: "Rua das Flores",
        number: "123",
        neighborhood: "Centro",
        city: "São Paulo",
        state: "SP",
        cep: "01001000",
        complement: "Apto 1",
        is_default: true
      }
    }
  */
  const parsed = addressSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ error: "Dados inválidos", details: zodDetails(parsed.error) });
  }

  try {
    const address = await addressesService.create(req.user.id, parsed.data);
    return res.status(201).json(address);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function get(req, res) {
  /*
    #swagger.tags = ['Endereços']
    #swagger.description = 'Retorna um endereço do usuário.'
    #swagger.parameters['id'] = { in: 'path', type: 'string' }
  */
  try {
    const address = await addressesService.get(req.user.id, req.params.id);
    return res.status(200).json(address);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function update(req, res) {
  /*
    #swagger.tags = ['Endereços']
    #swagger.description = 'Atualiza um endereço do usuário.'
    #swagger.parameters['id'] = { in: 'path', type: 'string' }
    #swagger.parameters['body'] = {
      in: 'body',
      required: true,
      schema: {
        street: "Rua das Flores",
        number: "123",
        neighborhood: "Centro",
        city: "São Paulo",
        state: "SP",
        cep: "01001-000",
        complement: "Apto 1",
        is_default: false
      }
    }
  */
  const parsed = addressSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ error: "Dados inválidos", details: zodDetails(parsed.error) });
  }

  try {
    const address = await addressesService.update(
      req.user.id,
      req.params.id,
      parsed.data,
    );
    return res.status(200).json(address);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function remove(req, res) {
  /*
    #swagger.tags = ['Endereços']
    #swagger.description = 'Remove um endereço do usuário.'
    #swagger.parameters['id'] = { in: 'path', type: 'string' }
  */
  try {
    await addressesService.remove(req.user.id, req.params.id);
    return res.status(204).send();
  } catch (error) {
    return handleError(res, error);
  }
}

export async function setDefault(req, res) {
  /*
    #swagger.tags = ['Endereços']
    #swagger.description = 'Define um endereço como padrão.'
    #swagger.parameters['id'] = { in: 'path', type: 'string' }
  */
  try {
    const result = await addressesService.setDefault(
      req.user.id,
      req.params.id,
    );
    return res.status(200).json(result);
  } catch (error) {
    return handleError(res, error);
  }
}