import TransactionDetails from '../../../components/TransactionDetails.js';

export const metadata = { title: 'Операция · Zen-Money' };

export default async function TransactionPage({ params }) {
  const { id } = await params;
  return <TransactionDetails id={id} />;
}
