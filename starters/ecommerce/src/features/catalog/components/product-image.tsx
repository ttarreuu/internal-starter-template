/**
 * Product image with a neutral placeholder. Uses <img> because image URLs are entered by staff
 * and can be on any host. Once images live on one host (e.g. Supabase Storage), switch to
 * next/image and add that host to `images.remotePatterns` in next.config.ts.
 */
import { ImageIcon } from 'lucide-react';
import { cn } from 'cn';

export function ProductImage({
  src,
  alt,
  className,
  priority = false,
}: {
  src: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  if (!src) {
    return (
      <div
        className={cn('flex items-center justify-center bg-muted text-muted-foreground', className)}
      >
        <ImageIcon className="size-8" aria-hidden />
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      className={cn('bg-muted object-cover', className)}
    />
  );
}
