import './globals.css';
import { Inter } from 'next/font/google';
import Header from './_components/Header';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Personal AI Prompt Tool',
  description: 'Refine and manage your AI prompts with a RAG-powered assistant.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-50 text-gray-900`}>
        <Header />
        <main className="p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </body>
    </html>
  );
}