import { findCategoryById } from '../../../../lib/models/categoryModel.js';
import {
  deleteTransaction,
  findTransactionById,
  updateTransaction
} from '../../../../lib/models/transactionModel.js';
import { parseId, validateTransactionBody } from '../../../../lib/validators/transactionValidator.js';
import { errorResponse, readJsonBody, serverError } from '../../../../lib/server/http.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  try {
    const { value: id, error } = parseId((await params).id);
    if (error) {
      return errorResponse(400, error);
    }

    const transaction = findTransactionById(id);
    if (!transaction) {
      return errorResponse(404, 'Операция не найдена');
    }
    return Response.json(transaction);
  } catch (err) {
    return serverError(err);
  }
}

export async function PUT(request, { params }) {
  try {
    const { value: id, error: idError } = parseId((await params).id);
    if (idError) {
      return errorResponse(400, idError);
    }
    if (!findTransactionById(id)) {
      return errorResponse(404, 'Операция не найдена');
    }

    const { body, error: bodyError } = await readJsonBody(request);
    if (bodyError) {
      return errorResponse(400, bodyError);
    }

    const { value, error } = validateTransactionBody(body);
    if (error) {
      return errorResponse(400, error);
    }
    if (!findCategoryById(value.categoryId)) {
      return errorResponse(400, 'Категория с таким id не существует');
    }

    return Response.json(updateTransaction(id, value));
  } catch (err) {
    return serverError(err);
  }
}

export async function DELETE(request, { params }) {
  try {
    const { value: id, error } = parseId((await params).id);
    if (error) {
      return errorResponse(400, error);
    }
    if (!deleteTransaction(id)) {
      return errorResponse(404, 'Операция не найдена');
    }
    return Response.json({ message: 'Операция удалена', id });
  } catch (err) {
    return serverError(err);
  }
}
