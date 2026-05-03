import { Inter, Playfair_Display, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import Providers from './Providers';

const inter    = Inter({ subsets: ['latin'], variable: '--font-b', display: 'swap' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-d', display: 'swap' });
const mono     = JetBrains_Mono({ subsets: ['latin'], variable: '--font-m', display: 'swap' });

export const metadata = {
  title: 'ExamVault — Your Ultimate Archive of Exam Papers',
  description: 'Browse, filter, preview and download thousands of exam papers for CBSE, ICSE, B.Tech and more.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${mono.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
