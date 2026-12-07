import {
  parseId,
  parseTransactionFilters,
  validateTransactionBody
} from '../validators/transactionValidator.js';
import { sendServerError } from '../utils/http.js';

export function createTransactionsController(transactions, categories) {
  return {
    list(req, res) {
      try {
        const { filters, error } = parseTransactionFilters(req.query);
        if (error) {
          return res.status(400).json({ error });
        }
        res.json(transactions.findAll(filters));
      } catch (err) {
        sendServerError(res, err);
      }
    },

    create(req, res) {
      try {
        const { value, error } = validateTransactionBody(req.body);
        if (error) {
          return res.status(400).json({ error });
        }
        if (!categories.findById(value.categoryId)) {
          return res.status(400).json({ error: 'Категория с таким id не существует' });
        }
        res.status(201).json(transactions.create(value));
      } catch (err) {
        sendServerError(res, err);
      }
    },

    update(req, res) {
      try {
        const { value: id, error: idError } = parseId(req.params.id);
        if (idError) {
          return res.status(400).json({ error: idError });
        }
        if (!transactions.findById(id)) {
          return res.status(404).json({ error: 'Операция не найдена' });
        }

        const { value, error } = validateTransactionBody(req.body);
        if (error) {
          return res.status(400).json({ error });
        }
        if (!categories.findById(value.categoryId)) {
          return res.status(400).json({ error: 'Категория с таким id не существует' });
        }
        res.json(transactions.update(id, value));
      } catch (err) {
        sendServerError(res, err);
      }
    },

    remove(req, res) {
      try {
        const { value: id, error } = parseId(req.params.id);
        if (error) {
          return res.status(400).json({ error });
        }
        if (!transactions.remove(id)) {
          return res.status(404).json({ error: 'Операция не найдена' });
        }
        res.json({ message: 'Операция удалена', id });
      } catch (err) {
        sendServerError(res, err);
      }
    }
  };
}
