import { Inter, Playfair_Display, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import DemoBanner from '@/components/DemoBanner';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', weight: ['400', '500'] });

export const metadata = {
  title: 'The Strand Salon — Book Online',
  description: 'Book your appointment at The Strand Salon.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${mono.variable}`}>
      <body className="font-sans min-h-screen">
        <DemoBanner />
        {children}
      </body>
    </html>
  );
}
