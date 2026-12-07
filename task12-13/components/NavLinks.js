'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'Операции' },
  { href: '/add', label: 'Добавить' }
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="nav" aria-label="Основная навигация">
      {LINKS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          className={`nav__link${pathname === href ? ' nav__link--active' : ''}`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
