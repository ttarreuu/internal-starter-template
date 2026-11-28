'use client';

/** Filter controls that write to the URL (?q=, ?status=…). The server page reads and validates them. */
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const ALL = '__all__';

function useSetParam() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const setParam = (key: string, value: string | undefined) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete('page'); // new filter → back to page 1
    startTransition(() => router.replace(`${pathname}?${params}`));
  };
  return { setParam, searchParams, isPending };
}

export function SearchInput({
  placeholder = 'Cari…',
  param = 'q',
}: {
  placeholder?: string;
  param?: string;
}) {
  const { setParam, searchParams } = useSetParam();
  const current = searchParams.get(param) ?? '';
  const [value, setValue] = useState(current);

  useEffect(() => {
    if (value === current) return;
    const timer = setTimeout(() => setParam(param, value.trim() || undefined), 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <Input
      type="search"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      placeholder={placeholder}
      className="w-full sm:w-64"
      aria-label={placeholder}
    />
  );
}

export function SelectFilter({
  param,
  options,
  allLabel = 'Semua',
}: {
  param: string;
  options: { value: string; label: string }[];
  allLabel?: string;
}) {
  const { setParam, searchParams } = useSetParam();
  return (
    <Select
      value={searchParams.get(param) ?? ALL}
      onValueChange={(v) => setParam(param, v === ALL ? undefined : v)}
    >
      <SelectTrigger className="w-full sm:w-44" aria-label={allLabel}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
