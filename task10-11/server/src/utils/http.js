export function sendServerError(res, error) {
  console.error(error);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
}
