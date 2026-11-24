import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/useAuth';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'WhereTo? — Discover. Decide. Divide. | Smart Cafe & Dining Guide',
  description:
    'Discover beautiful cafes in Bhopal, plan outing budgets with friends, navigate with Google Maps, and split the bill fairly based on actual consumption.',
  keywords: [
    'WhereTo',
    'Bhopal cafes',
    'Bhopal restaurants',
    'split bill',
    'budget finder',
    'outing planner',
    'MP Nagar cafes',
    'Arera Colony dining',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,900;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex flex-col min-h-screen bg-[#FDFBF7] text-[#2D3748] antialiased selection:bg-[#7E9F88]/30 selection:text-[#2D4739]">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
