import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import { useLang } from '../i18n/LanguageContext';

const FACTS = [
  'Chambres climatisées ou ventilées',
  'Piscine et jardin avec paillotes',
  'Salle de sport',
  'Bar, restaurant et crèmerie',
  'Pâtisserie',
  'Supermarché',
  'Salle de conférence',
  'Station-service, pièces auto et garage sur le même site',
  'Wi-Fi gratuit, parking, sécurité de nuit et groupe électrogène',
  'Petit-déjeuner, piscine et salle de sport inclus dans le séjour',
  'Réception : français, anglais et mossi',
];

const TEAM = [
  { photo: 1692, label: 'Réception' },
  { photo: 1690, label: 'Réception' },
  { photo: 1815, label: 'Restaurant' },
  { photo: 1822, label: 'Restaurant' },
  { photo: 1676, label: 'Pâtisserie' },
  { photo: 1694, label: 'Supermarché' },
];

export default function About() {
  const { t } = useLang();

  return (
    <>
      <Seo
        title={t('À propos – City Center Hôtel, Cinkassé')}
        description={t(
          'Découvrez le City Center Hôtel à Cinkassé, Togo : son histoire, ses services et ses équipes.'
        )}
        path="/a-propos"
      />

      <header className="page-head">
        <div className="container">
          <h1>{t('À propos')}</h1>
          <p className="mb-0">
            {t('City Center Hôtel, à Cinkassé, ville frontière entre le Togo et le Burkina Faso.')}
          </p>
        </div>
      </header>

      <section className="pt-5">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <h2>{t('Un hôtel au cœur de Cinkassé')}</h2>
              <p>
                {t(
                  'Le City Center Hôtel accueille voyageurs, familles et professionnels à Cinkassé, ville frontière entre le Togo et le Burkina Faso. Il fait partie du Groupe Boukari S.A.'
                )}
              </p>
              <img
                className="group-logo-about"
                src="/img/groupe-boukari.png"
                alt="Groupe Boukari S.A."
                width={123}
                height={90}
                loading="lazy"
              />
              <p>
                {t(
                  'Sur un même site, tout est à portée de main : se loger, se restaurer, se détendre, faire ses courses et même faire le plein ou réparer son véhicule.'
                )}
              </p>
              <Link className="btn btn-cch" to="/equipements">
                {t('Voir les équipements')}
              </Link>
            </div>
            <div className="col-lg-6">
              <img
                className="w-100 intro-img wide"
                src="/img/photos/1654.jpg"
                alt={t("Piscine et paillote de l'hôtel")}
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="pt-0 pb-5">
        <div className="container">
          <h2>{t("L'hôtel en un coup d'œil")}</h2>
          <ul className="facts row">
            {FACTS.map((fact) => (
              <li className="col-md-6" key={fact}>
                {t(fact)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pt-0">
        <div className="container">
          <h2>{t('Notre équipe')}</h2>
          <p>
            {t(
              'Des équipes à votre service à la réception, au restaurant, à la pâtisserie et au supermarché.'
            )}
          </p>
          <div className="row g-3 team">
            {TEAM.map((member, index) => (
              <div className="col-6 col-md-4 col-lg-2" key={`${member.photo}-${index}`}>
                <figure>
                  <img
                    src={`/img/thumbs/${member.photo}.jpg`}
                    alt={t(member.label)}
                    loading="lazy"
                  />
                  <figcaption>{t(member.label)}</figcaption>
                </figure>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
