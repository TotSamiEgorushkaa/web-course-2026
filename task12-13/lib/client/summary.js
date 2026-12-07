function roundToCents(value) {
  return Math.round(value * 100) / 100;
}

export function calculateSummary(transactions) {
  let income = 0;
  let expense = 0;

  for (const transaction of transactions) {
    if (transaction.type === 'income') {
      income += transaction.amount;
    } else {
      expense += transaction.amount;
    }
  }

  return {
    income: roundToCents(income),
    expense: roundToCents(expense),
    balance: roundToCents(income - expense)
  };
}
