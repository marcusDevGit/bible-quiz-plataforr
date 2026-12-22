import { Request, Response } from "express";
import { AchievementsService } from "../services/achievements.service";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";

const achievementsService = new AchievementsService();

export class AchievementsController {
  async getAchievements(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as AuthenticatedRequest).userId;

      if (!userId) {
        res.status(401).json({ message: "Usuário não autenticado" });
        return;
      }

      const list = await achievementsService.getAchievementsList(userId);
      res.status(200).json({ achievements: list });
    } catch (error: any) {
      console.error("Erro ao obter conquistas:", error);
      res
        .status(500)
        .json({ message: "Erro interno ao obter conquistas" });
    }
  }
}
