import * as restaurantService from "../../services/owner/restaurant.service.js";
import {
  createRestaurantSchema,
  updateRestaurantSchema,
} from "../../validations/restaurants.schema.js";

export async function updateStatus(req, res) {
  /*
    #swagger.tags = ['Restaurantes']
    #swagger.description = 'Atualiza o status de um restaurante.'
    #swagger.parameters['id'] = { in: 'path', type: 'string' }
    #swagger.parameters['body'] = {
      in: 'body',
      required: true,
      schema: {
        status: "OPEN"
      }
    }
  */
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    const result = await restaurantService.updateStatus(id, status);
    return res.status(200).json(result);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ error: error.message });
    }

    console.error(error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
}

export async function create(req, res) {
  /*
    #swagger.tags = ['Restaurantes']
    #swagger.description = 'Cadastra um novo restaurante.'
    #swagger.parameters['body'] = {
      in: 'body',
      required: true,
      schema: {
        name: "Restaurante do João",
        cnpj: "12345678000199",
        phone: "11999990001",
        category_id: "123e4567-e89b-12d3-a456-426614174000",
        delivery_fee: 5.5,
        opening_hours: null,
        address: {
          street: "Rua das Flores",
          number: "123",
          neighborhood: "Centro",
          city: "São Paulo",
          state: "SP",
          cep: "01001000",
          complement: "Apto 1"
        }
      }
    }
  */
  try {
    const validated = createRestaurantSchema.parse(req.body);

    const restaurant = await restaurantService.create({
      adminId: req.user.id,
      ...validated,
    });

    return res.status(201).json(restaurant);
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

export async function update(req, res) {
  /*
    #swagger.tags = ['Restaurantes']
    #swagger.description = 'Atualiza os dados de um restaurante.'
    #swagger.parameters['id'] = { in: 'path', type: 'string' }
    #swagger.parameters['body'] = {
      in: 'body',
      required: true,
      schema: {
        name: "Restaurante do João",
        cnpj: "12345678000199",
        phone: "11999990001",
        category_id: "123e4567-e89b-12d3-a456-426614174000",
        delivery_fee: 7.0,
        opening_hours: null,
        address: {
          street: "Rua das Flores",
          number: "123",
          neighborhood: "Centro",
          city: "São Paulo",
          state: "SP",
          cep: "01001000",
          complement: "Apto 1"
        }
      }
    }
  */
  try {
    const { id } = req.params;
    const validated = updateRestaurantSchema.parse(req.body);
    const result = await restaurantService.update({ id, ...validated });
    return res.status(200).json(result);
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