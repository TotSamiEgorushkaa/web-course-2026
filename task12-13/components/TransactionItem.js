import Link from 'next/link';
import { formatDate, formatMoney } from '../lib/client/format.js';

export default function TransactionItem({ transaction, onDelete }) {
  const sign = transaction.type === 'income' ? '+' : '−';

  return (
    <li className={`transaction transaction--${transaction.type}`}>
      <Link href={`/transaction/${transaction.id}`} className="transaction__main">
        <span className="transaction__category">{transaction.category_name}</span>
        {transaction.comment ? (
          <span className="transaction__comment">{transaction.comment}</span>
        ) : null}
        <time className="transaction__date">{formatDate(transaction.date)}</time>
      </Link>
      <strong className={`transaction__amount amount--${transaction.type}`}>
        {sign}{formatMoney(transaction.amount)}
      </strong>
      <button
        type="button"
        className="icon-btn icon-btn--danger"
        aria-label="Удалить"
        title="Удалить"
        onClick={() => onDelete(transaction)}
      >
        ✕
      </button>
    </li>
  );
}
