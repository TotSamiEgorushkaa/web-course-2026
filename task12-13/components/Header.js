import Link from 'next/link';
import NavLinks from './NavLinks.js';
import ThemeToggle from './ThemeToggle.js';

export default function Header() {
  return (
    <header className="topbar">
      <Link href="/" className="topbar__brand">Zen-Money</Link>
      <NavLinks />
      <ThemeToggle />
    </header>
  );
}
