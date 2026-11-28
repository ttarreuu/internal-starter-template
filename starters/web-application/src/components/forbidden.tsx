import { ShieldX } from 'lucide-react';

/** Render from a page when the user lacks the page's permission. */
export function Forbidden() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <ShieldX className="size-10 text-muted-foreground" />
      <h1 className="mt-4 text-xl font-semibold">Akses ditolak</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Anda tidak memiliki izin untuk membuka halaman ini.
      </p>
    </div>
  );
}
