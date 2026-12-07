import { formatMoney } from '../lib/client/format.js';

export default function Summary({ income, expense, balance }) {
  return (
    <section className="card summary" aria-label="Сводка">
      <div className="summary__item">
        <span className="summary__label">Доходы</span>
        <strong className="amount amount--income">{formatMoney(income)}</strong>
      </div>
      <div className="summary__item">
        <span className="summary__label">Расходы</span>
        <strong className="amount amount--expense">{formatMoney(expense)}</strong>
      </div>
      <div className="summary__item">
        <span className="summary__label">Баланс</span>
        <strong className={`amount ${balance >= 0 ? 'amount--income' : 'amount--expense'}`}>
          {formatMoney(balance)}
        </strong>
      </div>
    </section>
  );
}
