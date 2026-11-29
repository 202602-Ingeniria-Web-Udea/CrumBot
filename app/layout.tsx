import type { Metadata } from 'next';
import { Geist_Mono, Roboto } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { TooltipProvider } from '@/components/ui/tooltip';

const roboto = Roboto({
  variable: '--font-roboto',
  subsets: ['latin'],
});

const monoFont = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Crumbot · Tu asistente de cocina con IA',
  description: 'Recetas, técnicas y sustitución de ingredientes con inteligencia artificial.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang='es' className={cn('h-full antialiased', roboto.variable, monoFont.variable)}>
      <body className='min-h-full flex flex-col'>
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  );
}
