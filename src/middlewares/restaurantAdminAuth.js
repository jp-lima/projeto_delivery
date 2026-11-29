import "dotenv/config";
import { prisma } from "../lib/prisma.js";

// Valida o papel de dono de restaurante e define o restaurante associado.
export async function restaurantAdminAuth(req, res, next) {
  const role = req.user?.role;

  if (role !== "restaurant_admin") {
    return res
      .status(403)
      .json({ error: "Acesso restrito a administradores de restaurantes" });
  }

  // Permite o cadastro do primeiro restaurante sem exigir restaurante pré-existente.
  const isRegister =
    req.path === "/register-restaurant" ||
    req.path.startsWith("/register-restaurant") ||
    (req.originalUrl || "").includes("/register-restaurant");
  if (isRegister) {
    return next();
  }

  try {
    const restaurant = await prisma.restaurant.findFirst({
      where: { adminId: req.user.id },
      select: { id: true },
    });

    if (!restaurant) {
      return res
        .status(404)
        .json({ error: "Restaurante não encontrado para este usuário" });
    }

    req.restaurantId = restaurant.id;
    next();
  } catch (error) {
    console.error("[restaurantAdminAuth] Erro ao buscar restaurante:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
}