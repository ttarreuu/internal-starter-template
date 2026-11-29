import { ContactForm } from '@/components/sections/contact-form';
import { Section } from '@/components/ui/section';
import { contact } from '@/config/site';
import { getPricingPlans, getServices } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Kontak',
  description: 'Hubungi kami untuk konsultasi desain interior gratis.',
  path: '/contact',
});

export default async function ContactPage() {
  const [services, plans] = await Promise.all([getServices(), getPricingPlans()]);
  const options = [
    ...services.map((s) => ({ value: s.id, label: s.title })),
    ...plans.map((p) => ({ value: p.id, label: `Paket ${p.name}` })),
  ];

  return (
    <>
      <Section title="Hubungi Kami" description="Isi formulir di bawah atau hubungi kami langsung.">
        <ul className="mx-auto grid max-w-2xl gap-4 text-center sm:grid-cols-3">
          <li>
            <a className="inline-flex min-h-11 items-center text-primary hover:underline" href={`mailto:${contact.email}`}>
              {contact.email}
            </a>
          </li>
          <li>
            <a className="inline-flex min-h-11 items-center text-primary hover:underline" href={`https://wa.me/${contact.whatsapp}`}>
              {contact.phone}
            </a>
          </li>
          <li className="text-muted-foreground">{contact.address}</li>
        </ul>
      </Section>
      <ContactForm services={options} className="pt-0" />
    </>
  );
}
