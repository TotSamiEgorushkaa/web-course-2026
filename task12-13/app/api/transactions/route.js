import { findCategoryById } from '../../../lib/models/categoryModel.js';
import { createTransaction, findTransactions } from '../../../lib/models/transactionModel.js';
import {
  parseTransactionFilters,
  validateTransactionBody
} from '../../../lib/validators/transactionValidator.js';
import {
  errorResponse,
  readJsonBody,
  searchParamsToObject,
  serverError
} from '../../../lib/server/http.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const query = searchParamsToObject(new URL(request.url).searchParams);
    const { filters, error } = parseTransactionFilters(query);
    if (error) {
      return errorResponse(400, error);
    }
    return Response.json(findTransactions(filters));
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(request) {
  try {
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

    return Response.json(createTransaction(value), { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
