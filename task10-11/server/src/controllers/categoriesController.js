import { validateCategoryBody } from '../validators/categoryValidator.js';
import { sendServerError } from '../utils/http.js';

export function createCategoriesController(categories) {
  return {
    list(req, res) {
      try {
        res.json(categories.findAll());
      } catch (err) {
        sendServerError(res, err);
      }
    },

    create(req, res) {
      try {
        const { value, error } = validateCategoryBody(req.body);
        if (error) {
          return res.status(400).json({ error });
        }
        if (categories.findDuplicate(value.name, value.type)) {
          return res.status(409).json({ error: 'Такая категория уже существует' });
        }
        res.status(201).json(categories.create(value));
      } catch (err) {
        sendServerError(res, err);
      }
    },

    find(req, res) {
      try {
        const category = categories.findById(req.params.id);
        if (!category) {
          return res.status(404).json({ error: 'Категория не найдена' });
        }
        res.json(category);
      } catch (err) {
        sendServerError(res, err);
      }
    }
  };
}