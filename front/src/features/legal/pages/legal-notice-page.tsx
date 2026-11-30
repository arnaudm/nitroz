import { PageTitle } from '@/components/layout/page-title';
import { PageHeading } from '@/components/ui/typography';
import { MascotBehindCard } from '@/components/ui/mascot';

const h2 = 'mt-5 mb-1.5 font-head text-(length:--t-m) font-medium text-ink';

// Les mentions légales : l'éditeur, particulier, n'y figure pas ; l'hébergeur, si (LCEN art. 6-III)
export function LegalNoticePage() {
  return (
    <div className="max-w-[62ch] text-muted [&_p]:text-ink">
      <PageTitle>Mentions légales</PageTitle>
      <MascotBehindCard
        pose="reflechit"
        size="compact"
        heading={<PageHeading className="text-ink">Mentions légales</PageHeading>}
      >
        <div className="border-t border-line-2 pt-1">
          <h2 className={h2}>Éditeur</h2>
          <p>
            Ce site est édité par un particulier, à titre non professionnel. Comme le permet
            l’article 6-III-2 de la loi pour la confiance dans l’économie numérique, son identité
            n’est pas publiée : elle a été communiquée à l’hébergeur. Contact :{' '}
            <a href="mailto:contact@nitroz.fr" className="underline underline-offset-[3px]">
              contact@nitroz.fr
            </a>
            .
          </p>
          <h2 className={h2}>Hébergement</h2>
          <p>
            Hetzner Online GmbH, Industriestr. 25, 91710 Gunzenhausen, Allemagne. Téléphone : +49
            (0)9831 505-0. Registre du commerce d’Ansbach, HRB 6089.
          </p>
          <p>
            Le serveur est à Falkenstein et les sauvegardes à Nuremberg, en Allemagne. Les e-mails
            partent par Mandrill, aux États-Unis.
          </p>
          <h2 className={h2}>Contenus</h2>
          <p>
            Les fiches de cours et d’exercices sont rédigées avec l’aide d’une intelligence
            artificielle. Elles suivent les programmes du cycle 4 de l’Éducation nationale. Une
            erreur peut s’y glisser : signalez-la avec le lien « Signaler une erreur » sous chaque
            fiche, ou écrivez-nous à{' '}
            <a href="mailto:contact@nitroz.fr" className="underline underline-offset-[3px]">
              contact@nitroz.fr
            </a>
            .
          </p>
        </div>
      </MascotBehindCard>
    </div>
  );
}

export const Component = LegalNoticePage;
