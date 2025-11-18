import type { Metadata } from 'next';
import '../src/app/globals.css';

export const metadata: Metadata = {
  title: 'QR HealthGen',
  description: 'Health information at your fingertips',
  viewport: 'width=device-width, initial-scale=1',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-screen bg-gray-50">
        <main className="min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}
