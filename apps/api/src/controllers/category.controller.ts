import { Request, Response, NextFunction } from "express";
import { CategoryService } from "../services/category.service";
import { categorySchema } from "@bible-quiz/shared-validation";

const categoryService = new CategoryService();

export class CategoryController {
  list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const categories = await categoryService.list();
      res.status(200).json(categories);
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validatedData = categorySchema.parse(req.body);
      const category = await categoryService.create(validatedData);
      res.status(201).json({
        message: "Categoria criada com sucesso.",
        category,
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
      const validatedData = categorySchema.parse(req.body);
      const category = await categoryService.update(id, validatedData);
      res.status(200).json({
        message: "Categoria atualizada com sucesso.",
        category,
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
      await categoryService.delete(id);
      res.status(200).json({
        message: "Categoria deletada com sucesso.",
      });
    } catch (error) {
      next(error);
    }
  };
}
