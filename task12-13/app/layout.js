import './globals.css';
import Header from '../components/Header.js';

export const metadata = {
  title: 'Zen-Money',
  description: 'Учёт доходов и расходов'
};

const themeScript = `(function () {
  try {
    var theme = localStorage.getItem('zenMoney:theme');
    if (theme !== 'dark' && theme !== 'light') {
      theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.dataset.theme = theme;
  } catch (error) {}
})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Header />
        <main className="layout">{children}</main>
      </body>
    </html>
  );
}
