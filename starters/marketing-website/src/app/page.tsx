import { faqJsonLd } from '@webscale/core/seo';
import { JsonLd } from '@/components/json-ld';
import { About } from '@/components/sections/about';
import { ContactForm } from '@/components/sections/contact-form';
import { Cta } from '@/components/sections/cta';
import { Faq } from '@/components/sections/faq';
import { Hero } from '@/components/sections/hero';
import { Portfolio } from '@/components/sections/portfolio';
import { Pricing } from '@/components/sections/pricing';
import { Services } from '@/components/sections/services';
import { Testimonials } from '@/components/sections/testimonials';
import { contact, primaryCta } from '@/config/site';
import { getFaqs, getPricingPlans, getProjects, getServices, getTestimonials } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({ path: '/' });

export default async function HomePage() {
  const [services, projects, testimonials, plans, faqs] = await Promise.all([
    getServices(),
    getProjects({ featuredOnly: true, limit: 4 }),
    getTestimonials(),
    getPricingPlans(),
    getFaqs(),
  ]);

  return (
    <>
      <JsonLd data={faqJsonLd(faqs)} />

      <Hero
        eyebrow="Studio Desain Interior"
        title="Ruang yang indah, nyaman, dan"
        highlight="siap dipakai"
        subtitle="Kami membantu rumah, kantor, dan ruang usaha di Jakarta tampil lebih baik dengan proses yang jelas dan anggaran terkontrol."
        primaryCta={primaryCta}
        secondaryCta={{ label: 'Lihat Portofolio', href: '/portfolio' }}
        highlights={['Konsultasi awal gratis', 'Anggaran transparan', 'Garansi pekerjaan']}
        image={{ src: '/images/placeholder.svg', alt: 'Contoh hasil desain interior' }}
      />

      <About
        eyebrow="Tentang Kami"
        title="Desain yang dimulai dari cara Anda menggunakan ruang"
        paragraphs={[
          'Sejak 2015 kami merancang lebih dari 200 ruang. Setiap proyek dimulai dengan memahami kebutuhan sehari-hari Anda.',
          'Tim kami mendampingi dari konsep hingga serah terima, sehingga Anda tidak perlu mengurus banyak vendor.',
        ]}
        stats={[
          { value: '200+', label: 'Proyek selesai' },
          { value: '10', label: 'Tahun pengalaman' },
          { value: '98%', label: 'Klien puas' },
        ]}
      />

      <Services eyebrow="Layanan" title="Apa yang kami kerjakan" items={services} />

      <Portfolio
        eyebrow="Portofolio"
        title="Proyek pilihan"
        items={projects.map((p) => ({ ...p, href: `/portfolio/${p.id}` }))}
        moreHref="/portfolio"
      />

      <Testimonials eyebrow="Testimoni" title="Kata klien kami" items={testimonials} />

      <Pricing
        eyebrow="Harga"
        title="Paket yang transparan"
        description="Harga sudah termasuk konsultasi dan revisi sesuai paket."
        plans={plans}
      />

      <Faq eyebrow="FAQ" title="Pertanyaan yang sering diajukan" items={faqs} />

      <Cta
        title="Siap mewujudkan ruang impian Anda?"
        description="Konsultasi awal gratis. Ceritakan kebutuhan Anda, kami bantu rencanakan."
        cta={primaryCta}
        secondaryCta={{ label: 'Chat WhatsApp', href: `https://wa.me/${contact.whatsapp}` }}
      />

      <ContactForm
        eyebrow="Kontak"
        title="Ceritakan proyek Anda"
        services={services.map((s) => ({ value: s.id, label: s.title }))}
      />
    </>
  );
}
