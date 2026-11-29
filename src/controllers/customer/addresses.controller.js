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
  /* #swagger.tags = ['Endereços'] */
  try {
    const result = await addressesService.list(req.user.id);
    return res.status(200).json(result);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function create(req, res) {
  /* #swagger.tags = ['Endereços'] */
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
  /* #swagger.tags = ['Endereços'] */
  try {
    const address = await addressesService.get(req.user.id, req.params.id);
    return res.status(200).json(address);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function update(req, res) {
  /* #swagger.tags = ['Endereços'] */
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
  /* #swagger.tags = ['Endereços'] */
  try {
    await addressesService.remove(req.user.id, req.params.id);
    return res.status(204).send();
  } catch (error) {
    return handleError(res, error);
  }
}

export async function setDefault(req, res) {
  /* #swagger.tags = ['Endereços'] */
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
