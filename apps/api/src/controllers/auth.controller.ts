import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { AuthService, isSafeAvatarValue } from "../services/auth.service";
import { registerSchema, loginSchema } from "@bible-quiz/shared-validation";

import { AuthenticatedRequest } from "../middlewares/auth.middleware";

export { isSafeAvatarValue };
const authService = new AuthService();

const updateProfileSchema = z.object({
  name: z.string().min(3, "O nome deve ter pelo menos 3 caracteres").optional(),
  password: z
    .union([
      z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
      z.literal(""),
    ])
    .optional(),
  avatar: z.string().nullable().optional(),
});

export class AuthController {
  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validatedData = registerSchema.parse(req.body);
      const user = await authService.register(validatedData);

      res.status(201).json({
        message: "Usuário cadastrado com sucesso",
        user,
      });
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validatedData = loginSchema.parse(req.body);
      const result = await authService.login(validatedData);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  me = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      const user = await authService.getProfile(userId);
      res.status(200).json({
        user,
        recentMatches: user.recentMatches,
        stats: user.stats,
      });
    } catch (error) {
      next(error);
    }
  };

  updateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      const validatedData = updateProfileSchema.parse(req.body ?? {});
      const user = await authService.updateProfile(userId, {
        name: validatedData.name,
        password: validatedData.password,
        avatar:
          validatedData.avatar === "" ? null : validatedData.avatar,
      });
      res.status(200).json({
        message: "Perfil atualizado com sucesso",
        user,
      });
    } catch (error) {
      next(error);
    }
  };

  getAdminStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const stats = await authService.getAdminStats();
      res.status(200).json(stats);
    } catch (error) {
      next(error);
    }
  };

  listUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const users = await authService.listUsers();
      res.status(200).json({ users });
    } catch (error) {
      next(error);
    }
  };
}
