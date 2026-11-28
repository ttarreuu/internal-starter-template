import Link from 'next/link';
import { Button } from '@/components/ui/button';

/** Prev/next links that keep the current filters. `searchParams` = the page's resolved searchParams. */
export function Pagination({
  page,
  totalPages,
  total,
  searchParams,
}: {
  page: number;
  totalPages: number;
  total: number;
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const href = (target: number) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      if (typeof value === 'string' && key !== 'page') params.set(key, value);
    }
    params.set('page', String(target));
    return `?${params}`;
  };

  return (
    <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
      <span>
        {total} data · halaman {page} dari {totalPages}
      </span>
      <div className="flex gap-2">
        {page > 1 ? (
          <Button variant="outline" size="sm" asChild>
            <Link href={href(page - 1)}>Sebelumnya</Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            Sebelumnya
          </Button>
        )}
        {page < totalPages ? (
          <Button variant="outline" size="sm" asChild>
            <Link href={href(page + 1)}>Berikutnya</Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            Berikutnya
          </Button>
        )}
      </div>
    </div>
  );
}
