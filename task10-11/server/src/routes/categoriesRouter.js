import express from 'express';

export function createCategoriesRouter(controller) {
  const router = express.Router();
  router.get('/', controller.list);
  router.post('/', controller.create);
  router.get('/:id', controller.find);
  return router;
}
