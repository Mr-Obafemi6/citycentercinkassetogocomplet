import { useLang } from '../i18n/LanguageContext';
import { greeting, waLink } from '../lib/whatsapp';

export default function WhatsAppButton() {
  const { lang } = useLang();

  return (
    <a
      className="wa"
      href={waLink(greeting(lang))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp"
      title="WhatsApp"
    >
      <i className="bi bi-whatsapp" aria-hidden="true" />
    </a>
  );
}
