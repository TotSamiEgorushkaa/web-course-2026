import {
  createCategory,
  findAllCategories,
  findDuplicateCategory
} from '../../../lib/models/categoryModel.js';
import { validateCategoryBody } from '../../../lib/validators/categoryValidator.js';
import { errorResponse, readJsonBody, serverError } from '../../../lib/server/http.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return Response.json(findAllCategories());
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

    const { value, error } = validateCategoryBody(body);
    if (error) {
      return errorResponse(400, error);
    }
    if (findDuplicateCategory(value.name, value.type)) {
      return errorResponse(409, 'Такая категория уже существует');
    }

    return Response.json(createCategory(value), { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
