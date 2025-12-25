import './globals.css';

export const metadata = {
  title: 'Hanout Price',
  description: 'Comparateur de prix communautaire',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}