import express from 'express';
import cors from 'cors';
import { createCategoryModel } from './models/categoryModel.js';
import { createTransactionModel } from './models/transactionModel.js';
import { createCategoriesController } from './controllers/categoriesController.js';
import { createTransactionsController } from './controllers/transactionsController.js';
import { createCategoriesRouter } from './routes/categoriesRouter.js';
import { createTransactionsRouter } from './routes/transactionsRouter.js';
import { notFound, errorHandler } from './middleware/errors.js';

export function createApp(db) {
  const categoryModel = createCategoryModel(db);
  const transactionModel = createTransactionModel(db);

  const categoriesController = createCategoriesController(categoryModel);
  const transactionsController = createTransactionsController(transactionModel, categoryModel);

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.use('/categories', createCategoriesRouter(categoriesController));
  app.use('/transactions', createTransactionsRouter(transactionsController));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
