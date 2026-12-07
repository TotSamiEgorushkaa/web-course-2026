import TransactionItem from './TransactionItem.js';

export default function TransactionList({ transactions, onDelete }) {
  return (
    <ul className="transactions">
      {transactions.map((transaction) => (
        <TransactionItem key={transaction.id} transaction={transaction} onDelete={onDelete} />
      ))}
    </ul>
  );
}
