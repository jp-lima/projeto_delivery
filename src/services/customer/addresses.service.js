import { randomUUID } from "crypto";
import { prisma } from "../../lib/prisma.js";
import { httpError } from "../../utils/httpError.js";

const NOT_FOUND_MSG = "Endereço não encontrado";

function format(address) {
  return {
    id: address.id,
    street: address.street,
    number: address.number,
    neighborhood: address.neighborhood,
    city: address.city,
    state: address.state,
    cep: address.cep,
    complement: address.complement,
    is_default: address.isDefault,
    created_at: address.createdAt,
  };
}

// Busca o endereço só se ele pertencer ao usuário logado
async function findOwned(userId, id) {
  const address = await prisma.address.findFirst({ where: { id, userId } });
  if (!address) throw httpError(404, NOT_FOUND_MSG);
  return address;
}

function fieldsFrom(data) {
  return {
    street: data.street,
    number: data.number,
    neighborhood: data.neighborhood,
    city: data.city,
    state: data.state,
    cep: data.cep,
    complement: data.complement ?? null,
  };
}

// GET /addresses
export async function list(userId) {
  const addresses = await prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
  return { data: addresses.map(format), total: addresses.length };
}

// GET /addresses/:id
export async function get(userId, id) {
  return format(await findOwned(userId, id));
}

// POST /addresses
export async function create(userId, data) {
  // O primeiro endereço do usuário vira o principal, se ele não escolheu
  const hasAddress = (await prisma.address.count({ where: { userId } })) > 0;
  const isDefault = data.is_default ?? !hasAddress;

  const newAddress = prisma.address.create({
    data: { id: randomUUID(), userId, ...fieldsFrom(data), isDefault },
  });

  if (!isDefault) return format(await newAddress);

  // Só pode existir um endereço principal: tira dos outros e cria este
  const [, created] = await prisma.$transaction([
    prisma.address.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    }),
    newAddress,
  ]);
  return format(created);
}

// PUT /addresses/:id
export async function update(userId, id, data) {
  await findOwned(userId, id);

  const changes = {
    ...fieldsFrom(data),
    ...(data.is_default !== undefined && { isDefault: data.is_default }),
  };
  const updateAddress = prisma.address.update({ where: { id }, data: changes });

  if (data.is_default !== true) return format(await updateAddress);

  const [, updated] = await prisma.$transaction([
    prisma.address.updateMany({
      where: { userId, isDefault: true, NOT: { id } },
      data: { isDefault: false },
    }),
    updateAddress,
  ]);
  return format(updated);
}

// DELETE /addresses/:id
export async function remove(userId, id) {
  await findOwned(userId, id);

  // Endereço usado em pedido ou restaurante não pode ser apagado
  const [orders, restaurants] = await Promise.all([
    prisma.order.count({ where: { addressId: id } }),
    prisma.restaurant.count({ where: { addressId: id } }),
  ]);
  if (orders > 0 || restaurants > 0) {
    throw httpError(
      400,
      "Endereço vinculado a pedidos ou restaurante não pode ser removido",
    );
  }

  await prisma.address.delete({ where: { id } });
}

// PATCH /addresses/:id/default
export async function setDefault(userId, id) {
  await findOwned(userId, id);

  await prisma.$transaction([
    prisma.address.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    }),
    prisma.address.update({ where: { id }, data: { isDefault: true } }),
  ]);

  return { id, is_default: true };
}
