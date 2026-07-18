import type { Metadata } from 'next';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import { openSauce, peaceSans } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'The Science Club',
  description:
    'Sparking a supernova of scientific breakthroughs in the age of AI.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${openSauce.variable} ${peaceSans.variable}`}>
      <body>
        <Nav />
        {children}
        <Footer />
      </body>
    </html>
  );
}
