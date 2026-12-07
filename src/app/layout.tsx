import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth';
import AppFrame from '@/components/AppFrame';
import { YearProvider } from '@/lib/year';

export const metadata: Metadata = {
  title: 'District Mineral Foundation, Chandrapur',
  description: 'District Mineral Foundation (DMF / PMKKKY) monitoring & management information system for Chandrapur district, Maharashtra — built on National DMF Portal project data.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AuthProvider>
          <YearProvider>
            <AppFrame>{children}</AppFrame>
          </YearProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
