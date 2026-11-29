/** Floating WhatsApp chat button (bottom-right). Rendered by the root layout when `floatingWhatsApp` is set in site.ts. */
import { Icon } from '@/components/ui/icon';

export interface WhatsAppButtonProps {
  /** Digits only, country code first (e.g. 6281234567890). */
  number: string;
  /** Pre-filled chat message. */
  message?: string;
  label?: string;
}

export function WhatsAppButton({ number, message, label = 'Chat WhatsApp' }: WhatsAppButtonProps) {
  const href = `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 inline-flex size-14 items-center justify-center gap-2 rounded-full bg-whatsapp text-whatsapp-foreground shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:right-6 sm:bottom-6 sm:h-12 sm:w-auto sm:px-5"
    >
      <Icon name="whatsapp" className="size-7 sm:size-5" />
      <span className="sr-only font-semibold sm:not-sr-only">{label}</span>
    </a>
  );
}
