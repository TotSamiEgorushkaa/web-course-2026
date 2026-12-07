export function errorResponse(status, message) {
  return Response.json({ error: message }, { status });
}

export function serverError(error) {
  console.error(error);
  return errorResponse(500, 'Внутренняя ошибка сервера');
}

export async function readJsonBody(request) {
  try {
    return { body: await request.json() };
  } catch {
    return { error: 'Некорректный JSON в теле запроса' };
  }
}

export function searchParamsToObject(searchParams) {
  const result = {};
  for (const key of new Set(searchParams.keys())) {
    const values = searchParams.getAll(key);
    result[key] = values.length > 1 ? values : values[0];
  }
  return result;
}
