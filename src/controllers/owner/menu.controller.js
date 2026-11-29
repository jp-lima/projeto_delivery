import * as menuService from "../../services/owner/menu.service.js";
import {
  idSchema,
  createMenuItemSchema,
  updateMenuItemSchema,
} from "../../validations/menu.schema.js";

export async function create(req, res) {
  /*
    #swagger.tags = ['Menu']
    #swagger.description = 'Cria um item no cardápio do restaurante.'
    #swagger.parameters['body'] = {
      in: 'body',
      required: true,
      schema: {
        name: "Pizza Margherita",
        description: "Pizza com molho de tomate e queijo",
        price: 39.9,
        available: true,
        category_id: "123e4567-e89b-12d3-a456-426614174000"
      }
    }
  */
  try {
    const validated = createMenuItemSchema.parse(req.body);

    const menuItem = await menuService.create({
      restaurantId: req.restaurantId,
      ...validated,
    });

    return res.status(201).json(menuItem);
  } catch (error) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "Dados inválidos", details: error.errors });
    }

    if (error.statusCode) {
      return res.status(error.statusCode).json({ error: error.message });
    }

    console.error(error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
}

export async function getAll(req, res) {
  /*
    #swagger.tags = ['Menu']
    #swagger.description = 'Lista os itens do cardápio do restaurante.'
    #swagger.parameters['name'] = { in: 'query', type: 'string' }
    #swagger.parameters['category_id'] = { in: 'query', type: 'string' }
    #swagger.parameters['available'] = { in: 'query', type: 'boolean' }
  */
  try {
    const filters = {
      name: req.query.name,
      category_id: req.query.category_id,
      available: req.query.available,
    };

    const result = await menuService.list({
      restaurantId: req.restaurantId,
      filters,
    });

    return res.status(200).json(result);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ error: error.message });
    }

    console.error(error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
}

export async function update(req, res) {
  /*
    #swagger.tags = ['Menu']
    #swagger.description = 'Atualiza um item do cardápio.'
    #swagger.parameters['id'] = { in: 'path', type: 'string' }
    #swagger.parameters['body'] = {
      in: 'body',
      required: true,
      schema: {
        name: "Pizza Margherita",
        description: "Pizza com molho de tomate e queijo",
        price: 42.5,
        available: false,
        category_id: "123e4567-e89b-12d3-a456-426614174000"
      }
    }
  */
  try {
    const { id } = req.params;
    idSchema.parse(id);

    const validated = updateMenuItemSchema.parse(req.body);

    const menuItem = await menuService.update({
      id,
      restaurantId: req.restaurantId,
      data: validated,
    });

    return res.status(200).json(menuItem);
  } catch (error) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "ID inválido", details: error.errors });
    }

    if (error.statusCode) {
      return res.status(error.statusCode).json({ error: error.message });
    }

    console.error(error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
}

export async function remove(req, res) {
  /*
    #swagger.tags = ['Menu']
    #swagger.description = 'Remove um item do cardápio.'
    #swagger.parameters['id'] = { in: 'path', type: 'string' }
  */
  try {
    const { id } = req.params;
    idSchema.parse(id);

    await menuService.remove({ id, restaurantId: req.restaurantId });

    return res.status(204).send();
  } catch (error) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "ID inválido", details: error.errors });
    }

    if (error.statusCode) {
      return res.status(error.statusCode).json({ error: error.message });
    }

    console.error(error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
}