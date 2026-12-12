import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import { useLang } from '../i18n/LanguageContext';

export default function NotFound() {
  const { t } = useLang();

  return (
    <>
      <Seo
        title={t('Page introuvable – City Center Hôtel')}
        description={t("La page que vous cherchez n'existe pas ou a été déplacée.")}
        path="/404"
      />

      <header className="page-head">
        <div className="container">
          <h1>{t('Page introuvable')}</h1>
          <p className="mb-0">{t("La page que vous cherchez n'existe pas ou a été déplacée.")}</p>
        </div>
      </header>

      <section className="pt-5">
        <div className="container">
          <Link className="btn btn-cch" to="/">
            {t("Retour à l'accueil")}
          </Link>
        </div>
      </section>
    </>
  );
}
