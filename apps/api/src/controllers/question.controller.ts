import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { QuestionService } from "../services/question.service";
import { questionSchema } from "@bible-quiz/shared-validation";

const questionService = new QuestionService();

const checkAnswerSchema = z.object({
  alternativeId: z.string().nullable().optional(),
});

export class QuestionController {
  list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { categoryId, difficulty, search, page, limit } = req.query;
      const filters = {
        categoryId: categoryId as string,
        difficulty: difficulty as "EASY" | "MEDIUM" | "HARD",
        search: search as string,
        page: page ? parseInt(page as string, 10) : undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
      };

      const isAdmin = req.user?.role === "ADMIN";
      const result = await questionService.list(filters, isAdmin);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };
  getById = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const isAdmin = req.user?.role === "ADMIN";
      const question = await questionService.getById(id, isAdmin);
      res.status(200).json(question);
    } catch (error) {
      next(error);
    }
  };

  checkAnswer = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const { alternativeId } = checkAnswerSchema.parse(req.body ?? {});
      const result = await questionService.checkAnswer(id, alternativeId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validatedData = questionSchema.parse(req.body);
      const question = await questionService.create(validatedData);
      res.status(201).json({
        message: "Pergunta criada com sucesso",
        question,
      });
    } catch (error) {
      next(error);
    }
  };
  update = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const validatedData = questionSchema.parse(req.body);
      const question = await questionService.update(id, validatedData);
      res.status(200).json({
        message: "Pergunta atualizada com sucesso.",
        question,
      });
    } catch (error) {
      next(error);
    }
  };
  delete = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      await questionService.delete(id);
      res.status(200).json({
        message: "Pergunta excluída com sucesso.",
      });
    } catch (error) {
      next(error);
    }
  };
}
