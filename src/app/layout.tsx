import type { Metadata } from 'next';
import { JetBrains_Mono, Poppins, Raleway } from 'next/font/google';
import './globals.css';
import { StatPythonProvider } from '@/lib/store';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
});

const raleway = Raleway({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-raleway',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
});

export const metadata: Metadata = {
  title: 'StatPython — Virtual Lab Group Investigation',
  description:
    'Virtual Lab Berbasis Web Menerapkan Model Group Investigation pada Mata Pelajaran Informatika Fase E Elemen Literasi Digital.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${poppins.variable} ${raleway.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased bg-cream text-ink">
        <StatPythonProvider>{children}</StatPythonProvider>
      </body>
    </html>
  );
}
