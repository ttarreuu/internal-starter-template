/**
 * Posts to /api/contact (src/app/api/contact/route.ts).
 * Without JS: native form POST → redirect to /thank-you.
 * With JS: fetch + inline field errors, no page reload (contact-form-fields.tsx).
 * Fields must match contactSchema in src/lib/contact.ts.
 */
import { ContactFormFields } from '@/components/sections/contact-form-fields';
import { Section, type SectionHeading } from '@/components/ui/section';
import { HONEYPOT_FIELD } from '@/lib/contact';

export interface ContactFormProps extends SectionHeading {
  /** Options for the "service" select. Omit to hide the field. */
  services?: { value: string; label: string }[];
  submitLabel?: string;
  successMessage?: string;
  errorMessage?: string;
  className?: string;
}

export function ContactForm({
  services = [],
  submitLabel = 'Kirim Pesan',
  successMessage = 'Terima kasih! Pesan Anda sudah kami terima dan akan segera kami balas.',
  errorMessage = 'Maaf, pesan gagal dikirim. Silakan coba lagi atau hubungi kami lewat WhatsApp.',
  className,
  ...heading
}: ContactFormProps) {
  return (
    <Section id="contact-form" className={className} {...heading}>
      <ContactFormFields
        services={services}
        submitLabel={submitLabel}
        successMessage={successMessage}
        errorMessage={errorMessage}
        honeypotField={HONEYPOT_FIELD}
      />
    </Section>
  );
}
