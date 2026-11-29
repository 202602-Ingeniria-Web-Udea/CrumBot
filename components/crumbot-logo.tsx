import Image from 'next/image';
import { cn } from '@/lib/utils';

export function CrumbotLogo({ className }: { className?: string }) {
  return (
    <Image
      src='/crumbot-logo.png'
      alt='Crumbot'
      width={450}
      height={450}
      priority
      className={cn('size-10 shrink-0 object-contain', className)}
    />
  );
}
