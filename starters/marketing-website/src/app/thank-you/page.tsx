// Redirect target for contact form posts without JavaScript. noindex, and not in the sitemap.
import { Button } from '@/components/ui/button';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({ title: 'Terima kasih', path: '/thank-you', noindex: true });

export default function ThankYouPage() {
  return (
    <section className="mx-auto max-w-xl px-4 py-32 text-center">
      <h1 className="text-3xl font-bold tracking-tight">Terima kasih!</h1>
      <p className="mt-4 text-muted-foreground">
        Pesan Anda sudah kami terima. Kami akan menghubungi Anda secepatnya.
      </p>
      <Button href="/" className="mt-8">
        Kembali ke beranda
      </Button>
    </section>
  );
}
