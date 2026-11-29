'use client';

/** Client part of ContactForm. Use <ContactForm> in pages, not this component. */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type ApiResult = { ok: true } | { ok: false; error: { details?: Record<string, string[]> } };
type Status = { tone: 'success' | 'error'; text: string } | null;

export interface ContactFormFieldsProps {
  services: { value: string; label: string }[];
  submitLabel: string;
  successMessage: string;
  errorMessage: string;
  honeypotField: string;
}

const noSubscribe = () => () => {};
/** ?error=1: the no-JS submission failed (set by the API route redirect). */
const hasUrlError = () => new URLSearchParams(window.location.search).has('error');

const input =
  'mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2.5 text-base shadow-sm transition-colors sm:text-sm focus:border-ring focus:outline-2 focus:outline-ring/40 aria-[invalid=true]:border-destructive';

export function ContactFormFields({
  services,
  submitLabel,
  successMessage,
  errorMessage,
  honeypotField,
}: ContactFormFieldsProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>(null);
  const [pending, setPending] = useState(false);
  const urlError = useSyncExternalStore(noSubscribe, hasUrlError, () => false);
  const [submitted, setSubmitted] = useState(false);
  const shown: Status =
    status ?? (urlError && !submitted ? { tone: 'error', text: errorMessage } : null);

  // Read the query on the client (not useSearchParams) so the page stays fully static.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // Preselect service from ?service=… (pricing CTAs link here).
    const preset = params.get('service');
    const select = formRef.current?.elements.namedItem('service');
    if (preset && select instanceof HTMLSelectElement) select.value = preset;
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setErrors({});
    setStatus(null);
    setSubmitted(true);
    setPending(true);
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { accept: 'application/json' },
      });
      const result = (await res.json()) as ApiResult;
      if (result.ok) {
        form.reset();
        setStatus({ tone: 'success', text: successMessage });
        return;
      }
      const details = result.error.details;
      if (details) {
        setErrors(Object.fromEntries(Object.entries(details).map(([k, v]) => [k, v[0] ?? ''])));
      } else {
        setStatus({ tone: 'error', text: errorMessage });
      }
    } catch {
      setStatus({ tone: 'error', text: errorMessage });
    } finally {
      setPending(false);
    }
  }

  const field = (name: string) => ({
    name,
    id: `cf-${name}`,
    className: input,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `cf-${name}-error` : undefined,
  });
  const fieldError = (name: string) => (
    <p id={`cf-${name}-error`} className="mt-1 text-xs text-destructive">
      {errors[name]}
    </p>
  );

  return (
    <form
      ref={formRef}
      method="post"
      action="/api/contact"
      onSubmit={onSubmit}
      noValidate
      className="relative mx-auto grid max-w-2xl gap-5 rounded-2xl border border-border bg-card p-6 shadow-sm sm:grid-cols-2 sm:p-10"
    >
      <div>
        <label htmlFor="cf-name" className="text-sm font-medium">
          Nama *
        </label>
        <input {...field('name')} required maxLength={100} autoComplete="name" />
        {fieldError('name')}
      </div>
      <div>
        <label htmlFor="cf-email" className="text-sm font-medium">
          Email *
        </label>
        <input {...field('email')} type="email" required autoComplete="email" />
        {fieldError('email')}
      </div>
      <div>
        <label htmlFor="cf-phone" className="text-sm font-medium">
          No. WhatsApp
        </label>
        <input {...field('phone')} type="tel" autoComplete="tel" placeholder="08xx" />
        {fieldError('phone')}
      </div>
      <div>
        <label htmlFor="cf-company" className="text-sm font-medium">
          Perusahaan
        </label>
        <input {...field('company')} autoComplete="organization" />
        {fieldError('company')}
      </div>
      {services.length > 0 && (
        <div className="sm:col-span-2">
          <label htmlFor="cf-service" className="text-sm font-medium">
            Layanan
          </label>
          <select {...field('service')} defaultValue="">
            <option value="">Pilih layanan</option>
            {services.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="sm:col-span-2">
        <label htmlFor="cf-message" className="text-sm font-medium">
          Pesan *
        </label>
        <textarea {...field('message')} required minLength={10} maxLength={5000} rows={5} />
        {fieldError('message')}
      </div>

      {/* Honeypot: hidden from people, filled by bots. */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="cf-hp">Website</label>
        <input id="cf-hp" name={honeypotField} tabIndex={-1} autoComplete="off" />
      </div>

      <div className="sm:col-span-2">
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={pending}>
          {submitLabel}
        </Button>
        <p
          className={cn(
            'mt-4 text-sm',
            shown?.tone === 'success' && 'text-primary',
            shown?.tone === 'error' && 'text-destructive',
          )}
          role="status"
          aria-live="polite"
        >
          {shown?.text}
        </p>
      </div>
    </form>
  );
}
