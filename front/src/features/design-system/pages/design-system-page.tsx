import { useRef, useState } from 'react';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { ChoiceCard, ChoiceChip, ChoiceTile, StepDots } from '@/components/ui/choice';
import { ExplainBoxes } from '@/components/ui/explain-boxes';
import { CheckboxField, TextField } from '@/components/ui/field';
import {
  CalendarIcon,
  CheckIcon,
  FlagIcon,
  GiftIcon,
  NoClockIcon,
  ShortTextIcon,
  StairsIcon,
  StarIcon,
  TargetIcon,
  TrendIcon,
} from '@/components/ui/icons';
import { Paper } from '@/components/ui/paper';
import { Pill } from '@/components/ui/pill';
import { Stars } from '@/components/ui/stars';
import { Stepper } from '@/components/ui/stepper';
import { Tooltip } from '@/components/ui/tooltip';
import { Lead, PageHeading, pageHeadingClass, TextLink } from '@/components/ui/typography';
import { WeekBar } from '@/components/ui/week-bar';
import { Mascot, MascotBehindCard } from '@/components/ui/mascot';
import type { MascotPose } from '@/components/ui/mascot';
import { AVATARS, WEEKDAYS } from '@/features/accounts/types';
import { RewardCard } from '@/features/today/components/reward-card';
import {
  CurrentSessionCard,
  DoneSessionCard,
  NextSessionCard,
} from '@/features/today/components/session-cards';
import { StreakCard } from '@/features/today/components/streak-card';

import { DsBlock, DsSection, Specimen } from '../components/ds-section';
import { SubjectSwatches, SwatchGrid } from '../components/swatch';
import {
  AdultKeyDemo,
  AnswerKeyDemo,
  CorrectedDemo,
  FormulaDemo,
  WorksheetDemo,
} from '../components/worksheet-demo';
import {
  HISTORY_NEXT,
  HISTORY_TODO,
  LESSON_HTML,
  MATHS_DONE,
  MATHS_TODO,
  STREAK,
  SUBJECTS,
  TONE,
} from '../samples';
import { COLORS } from '../tokens';

const TOC = [
  ['principes', 'Principes'],
  ['couleurs', 'Couleurs'],
  ['typographie', 'Typographie'],
  ['formes', 'Formes'],
  ['boutons', 'Boutons et liens'],
  ['etiquettes', 'Étiquettes'],
  ['champs', 'Champs'],
  ['aujourdhui', 'Aujourd’hui'],
  ['progression', 'Progression'],
  ['seance', 'Séance'],
  ['saisie', 'Saisie'],
  ['note', 'Note'],
  ['fiche', 'Fiche papier'],
  ['icones', 'Icônes'],
  ['mascotte', 'Mascotte'],
  ['ton', 'Ton'],
] as const;

const RULES = [
  [
    TargetIcon,
    'Une seule chose à faire',
    'Chaque écran a un seul bouton violet et un seul bloc principal, la séance à faire. Ce qui ne sert pas maintenant est ailleurs.',
  ],
  [
    NoClockIcon,
    'Jamais de chrono',
    'Pas de minuteur ni de compte à rebours, pas de date de fin. On indique une durée « environ », jamais une limite. Et on ne le dit pas à l’élève : « pas de chrono » laisserait croire qu’il y en a ailleurs.',
  ],
  [
    StairsIcon,
    'Montrer la prochaine marche',
    'L’élève voit sa semaine et ses deux séances du jour, pas toute l’année. La vue d’ensemble est pour les parents.',
  ],
  [
    CheckIcon,
    'On ne perd jamais rien',
    'Une feuille ratée revient plus tard, l’étoile attend. Pas de rouge, rien ne se retire.',
  ],
  [
    ShortTextIcon,
    'Lire sans effort',
    'Atkinson Hyperlegible en 17 px pour tout ce qui se lit. Le 15 px est réservé aux étiquettes de quelques mots.',
  ],
  [
    TrendIcon,
    'De l’élan, pas de la vitesse',
    'Nitroz donne de l’élan quand on réussit, il ne presse jamais. Une animation répond à une action ou à une réussite, une seule fois ; rien ne tourne ni ne clignote en continu.',
  ],
] as const;

const SCALE = [
  [
    'Chiffre clé, Rubik 800',
    '--t-xxl',
    '44 px',
    'font-head text-xxl leading-none font-extrabold',
    '89 %',
  ],
  [
    'Titre de page, Rubik 800',
    '--t-xl',
    '34 px, 27 px sur téléphone',
    pageHeadingClass,
    'Ta séance du jour',
  ],
  ['Titre, Rubik 800', '--t-l', '27 px', 'font-head text-l font-extrabold', 'Nouvelle étoile !'],
  [
    'Sous-titre, Rubik 700',
    '--t-m',
    '21 px, plus petit jamais',
    'font-head text-(length:--t-m) font-bold',
    'Tes séances du jour',
  ],
  [
    'Texte, Atkinson 400 et 700',
    '--t-s',
    '17 px',
    'text-s',
    'Deux jours après la feuille 1 : la feuille 2, sans regarder le cours.',
  ],
  ['Étiquette, Atkinson 700', '--t-xs', '15 px, quelques mots', 'text-xs font-bold', 'Maths'],
  [
    'Fiche papier, Atkinson',
    '--t-paper',
    '18 px, interligne 1,55',
    'text-(length:--t-paper) leading-[1.55]',
    'La fiche se lit comme le PDF imprimé.',
  ],
] as const;

const RADII = [
  ['Pilule', '--r-pill', 'étiquettes, jauges'],
  ['Grand', '--r-l', '22 px, cartes, papier'],
  ['Moyen', '--r-m', '14 px, boutons, encadrés'],
  ['Petit', '--r-s', '8 px, champs, focus'],
] as const;

const ICONS = [
  [StarIcon, 'StarIcon', 'étoile, pleine', true],
  [CalendarIcon, 'CalendarIcon', 'la semaine', false],
  [CheckIcon, 'CheckIcon', 'séance faite, série', false],
  [GiftIcon, 'GiftIcon', 'récompense des parents', false],
  [FlagIcon, 'FlagIcon', 'signaler une erreur', false],
  [TargetIcon, 'TargetIcon', 'une seule chose à faire', false],
  [NoClockIcon, 'NoClockIcon', 'pas de chrono', false],
  [StairsIcon, 'StairsIcon', 'la prochaine marche', false],
  [ShortTextIcon, 'ShortTextIcon', 'lire sans effort', false],
  [TrendIcon, 'TrendIcon', 'de l’élan', false],
] as const;

const grid2 = 'grid gap-4 md:grid-cols-2';

// L'étiquette d'une matière : sa pastille et son nom, dans sa couleur claire
function SubjectChip({ subject, name }: { subject: string; name: string }) {
  return (
    <span
      data-m={subject}
      className="inline-flex items-center gap-2 self-start rounded-pill bg-fill-1 px-3 py-1 text-xs font-bold whitespace-nowrap text-m-night"
    >
      <i aria-hidden="true" className="size-2 rounded-full bg-m-night" />
      {name}
    </span>
  );
}

// Un bouton-icône : son libellé en aria-label, montré par l'infobulle
function IconButton({
  tone,
  align = 'start',
}: {
  tone: 'night' | 'paper';
  align?: 'start' | 'end';
}) {
  return (
    <span className="group relative inline-flex self-start">
      <button
        type="button"
        aria-label="Signaler une erreur"
        className={`grid size-11 place-items-center rounded-full transition ${
          tone === 'paper'
            ? 'text-paper-muted hover:bg-black/5 hover:text-paper-ink'
            : 'text-muted hover:bg-fill-2 hover:text-ink'
        }`}
      >
        <FlagIcon className="size-5" />
      </button>
      <Tooltip label="Signaler une erreur" align={align} tone={tone} />
    </span>
  );
}

// Les poses du renard, et où chacune sert
const MASCOT_POSES: [MascotPose, string][] = [
  ['presente', 'Accueil, arrivée, Aujourd’hui avant la 1re séance, connexion, réglages'],
  ['elan', 'Une séance faite, une à faire ; choisir une matière ; un chapitre'],
  ['serein', 'Les deux séances faites ; Mes chapitres ; le compte'],
  ['bravo', 'Feuille réussie ; connecté par le lien'],
  ['a-revoir', 'Bilan sans étoile'],
  ['reflechit', 'Relire le cours ; page introuvable ; un lien qui ne marche plus'],
  ['etoile', 'Bilan : 1re ou 2e étoile'],
  ['emerveille', 'Bilan : 3e étoile, ou la récompense des parents atteinte'],
  ['tete', 'Pendant la séance, à côté des étapes'],
];

// Le design system vivant : chaque règle, rendue par les composants du front
export function DesignSystemPage() {
  const [replay, setReplay] = useState(0);
  const [days, setDays] = useState<string[]>(['mon', 'wed', 'sat']);
  const [avatar, setAvatar] = useState('fox');
  const [track, setTrack] = useState('3eme');
  const lessonRef = useRef<HTMLDivElement>(null);

  return (
    <div>
      <PageTitle>Design system</PageTitle>
      <meta name="robots" content="noindex" />
      <header className="mb-10 flex flex-col gap-4 sm:mb-14">
        <PageHeading>Design system</PageHeading>
        <Lead className="max-w-[56ch]">
          Deux séances par jour, une barre pour la semaine, trois étoiles par chapitre.
        </Lead>
        <div className="flex max-w-[64ch] flex-col gap-3 text-muted [&_code]:font-mono [&_code]:text-[.9em] [&_code]:text-ink">
          <p>
            Le style vient de « Passe de saison », choisi par l’élève le 17 novembre, dans une
            version sobre : pas de piste, pas de niveau, pas de palier, pas de badge à gagner. Le
            nom Nitroz date du 23.
          </p>
          <p>
            Cette page est la référence : chaque exemple est rendu par les composants du front (
            <code>components/ui</code> et ceux des features). Les valeurs vivent dans{' '}
            <code>front/src/tokens.css</code>, seule source : <code>docs/02-maquettes/ds.css</code>{' '}
            l’importe pour la maquette, et le <code>@theme</code> de{' '}
            <code>front/src/index.css</code> en fait les classes Tailwind (<code>bg-night</code>,{' '}
            <code>text-gold</code>, <code>text-m-night</code>, <code>rounded-(--r-l)</code>…).
          </p>
          <p>
            Le site est sombre par défaut ; l’icône en haut à droite passe en clair (US-55). Le
            clair redéfinit les mêmes jetons, sous <code>:root[data-theme='light']</code> : chaque
            exemple de cette page se regarde dans les deux.
          </p>
        </div>
      </header>

      <div className="lg:grid lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-12">
        <nav aria-label="Sommaire" className="mb-12 lg:sticky lg:top-24 lg:mb-0 lg:self-start">
          <ul className="flex flex-wrap gap-1.5 lg:flex-col lg:gap-0.5">
            {TOC.map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="flex min-h-(--hit) items-center rounded-pill bg-fill-1 px-3.5 text-xs font-bold text-muted transition hover:bg-fill-2 hover:text-ink lg:min-h-9 lg:rounded-s lg:bg-transparent"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0">
          <DsSection
            id="principes"
            title="Six règles"
            lead={
              <p>Elles passent avant tout le reste : un écran qui en contredit une se reprend.</p>
            }
          >
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {RULES.map(([Icon, title, text]) => (
                <li
                  key={title}
                  className="flex flex-col gap-2 rounded-(--r-l) border border-line bg-card p-5"
                >
                  <Icon className="size-7 text-accent-text" />
                  <b className="font-head text-(length:--t-m) leading-[1.2] font-bold">{title}</b>
                  <p className="text-muted">{text}</p>
                </li>
              ))}
            </ul>
          </DsSection>

          <DsSection
            id="couleurs"
            title="Couleurs"
            lead={
              <p>
                Le fond est un bleu nuit. Le violet veut dire agir et avancer : le bouton principal,
                la barre, la série, le focus clavier. L’or veut dire gagné : les ★ et la récompense
                des parents quand elle est atteinte, rien d’autre. La carte de la séance à faire est
                blanche : c’est elle qu’on voit en premier. Les fiches gardent le papier clair et
                les couleurs des PDF. Pas de couleur en dur : un jeton existant, ou un jeton ajouté
                à <code>tokens.css</code>.
              </p>
            }
          >
            <DsBlock title="Fond et texte">
              <SwatchGrid specs={COLORS.base} />
            </DsBlock>
            <DsBlock title="Violet : agir et avancer">
              <SwatchGrid specs={COLORS.violet} />
            </DsBlock>
            <DsBlock title="Or : ce qui est gagné">
              <SwatchGrid specs={COLORS.gold} />
            </DsBlock>
            <DsBlock title="Carte de la séance">
              <SwatchGrid specs={COLORS.quest} />
            </DsBlock>
            <DsBlock
              title="Voiles"
              lead={
                <p>
                  Quatre niveaux de blanc transparent posés sur le fond, et pas d’autre : deux
                  remplissages, deux traits.
                </p>
              }
            >
              <SwatchGrid specs={COLORS.veils} />
            </DsBlock>
            <DsBlock title="États" lead={<p>Ce qui est à revoir est orange, jamais rouge.</p>}>
              <SwatchGrid specs={COLORS.states} />
            </DsBlock>
            <DsBlock title="Papier">
              <SwatchGrid specs={COLORS.paper} />
            </DsBlock>
            <DsBlock
              title="Matières"
              lead={
                <p>
                  <code>--m</code> sert sur le papier (titres, bordures), <code>--m-soft</code> pour
                  les fonds clairs, <code>--mc</code> sur le fond sombre. On les obtient en posant{' '}
                  <code>data-m="maths"</code> sur un conteneur, puis <code>text-m</code>,{' '}
                  <code>bg-m-soft</code> ou <code>text-m-night</code> à l’intérieur.
                </p>
              }
            >
              <SubjectSwatches />
            </DsBlock>
          </DsSection>

          <DsSection
            id="typographie"
            title="Typographie"
            lead={
              <p>
                Rubik pour les titres et les chiffres : ronde et solide. Atkinson Hyperlegible pour
                tout ce qui se lit : elle est conçue pour distinguer les lettres qui se ressemblent
                (I, l, 1). Le logo est en Rubik italique, seul endroit où l’on penche. Titres en{' '}
                <code>font-head</code>, le texte n’a pas de classe.
              </p>
            }
          >
            <dl className="flex flex-col">
              {SCALE.map(([label, token, size, className, sample]) => (
                <div
                  key={token}
                  className="grid items-baseline gap-1 border-b border-line py-3.5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-5"
                >
                  <dt className="text-xs leading-[1.4] text-muted">
                    {label}
                    <br />
                    <code className="font-mono text-[.9em] text-ink">{token}</code> {size}
                  </dt>
                  <dd className={`min-w-0 ${className}`}>{sample}</dd>
                </div>
              ))}
            </dl>
          </DsSection>

          <DsSection
            id="formes"
            title="Formes"
            lead={
              <p>
                Tout est arrondi. Plus un élément est grand, plus son arrondi est grand. Les
                boutons, les onglets et les cartes ont des coins arrondis ; les étiquettes et les
                jauges sont en pilule.
              </p>
            }
          >
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {RADII.map(([name, token, use]) => (
                <div key={token} className="flex flex-col gap-1.5 text-xs">
                  <span
                    aria-hidden="true"
                    className="mb-1 h-15 border border-line bg-card-2"
                    style={{ borderRadius: `var(${token})` }}
                  />
                  <b>{name}</b>
                  <span className="text-muted">
                    <code className="font-mono text-ink">{token}</code> {use}
                  </span>
                </div>
              ))}
            </div>

            <DsBlock
              title="Cible tactile"
              lead={
                <p>
                  Tout ce qui se touche fait au moins 44 px de haut (<code>--hit</code>, classe{' '}
                  <code>min-h-(--hit)</code>), sur téléphone comme sur grand écran.
                </p>
              }
            >
              <div className="flex flex-wrap items-center gap-4">
                <span className="flex h-(--hit) items-center gap-2 text-xs text-muted">
                  <i aria-hidden="true" className="h-full w-1 rounded-pill bg-line-2" />
                  44 px
                </span>
                <Button variant="ghost">Bouton</Button>
                <ChoiceChip type="checkbox" defaultChecked>
                  Pastille
                </ChoiceChip>
                <IconButton tone="night" align="end" />
              </div>
            </DsBlock>

            <DsBlock title="Cartes">
              <div className="grid gap-4 md:grid-cols-3">
                <Card className="flex flex-col gap-2">
                  <b className="font-head text-(length:--t-m) font-bold">Carte</b>
                  <p className="text-muted">
                    <code className="font-mono text-[.9em] text-ink">Card</code> : fond{' '}
                    <code className="font-mono text-[.9em] text-ink">--card</code> uni, bordure{' '}
                    <code className="font-mono text-[.9em] text-ink">--line</code>. Pour les
                    panneaux secondaires : colonne de séance, liste, réglages.
                  </p>
                </Card>
                <div className="flex flex-col gap-2 rounded-(--r-l) bg-fill-1 px-5.5 py-5 shadow-[inset_0_0_0_1px_var(--line)]">
                  <b className="font-head text-(length:--t-m) font-bold">Petite carte</b>
                  <p className="text-muted">
                    Voile <code className="font-mono text-[.9em] text-ink">--fill-1</code> et trait{' '}
                    <code className="font-mono text-[.9em] text-ink">--line</code>. Pour une
                    information à côté des séances : la série, une séance faite ou à venir.
                  </p>
                </div>
                <div className="flex flex-col gap-2 rounded-(--r-l) border-[1.5px] border-quest-edge bg-quest px-5.5 py-5 text-quest-ink">
                  <b className="font-head text-(length:--t-m) font-bold">Carte de la séance</b>
                  <p className="text-quest-muted">
                    Blanche, une seule par écran : la séance à faire maintenant. Voir la section{' '}
                    <a href="#aujourdhui" className="font-bold text-quest-accent underline">
                      Aujourd’hui
                    </a>
                    .
                  </p>
                </div>
              </div>
            </DsBlock>
          </DsSection>

          <DsSection
            id="boutons"
            title="Boutons et liens"
            lead={
              <p>
                Le bouton violet dit exactement ce qui va se passer. Un seul par écran. Il a une
                tranche plus sombre et s’enfonce quand on appuie. Tout ce qui se touche montre la
                main au survol ; un bouton désactivé montre le sens interdit.
              </p>
            }
          >
            <div className={grid2}>
              <Specimen label="Principal : Button, et size big">
                <div className="flex flex-wrap items-center gap-3.5">
                  <Button size="big">Lancer ma séance</Button>
                  <Button>J’ai lu, à la feuille</Button>
                </div>
              </Specimen>
              <Specimen label="Secondaire et lien : variant ghost, TextLink">
                <div className="flex flex-wrap items-center gap-3.5">
                  <Button variant="ghost">Ouvrir le PDF à imprimer</Button>
                  <TextLink to="#boutons">Retour à aujourd’hui</TextLink>
                </div>
              </Specimen>
              <Specimen label="Désactivé : la feuille n’est pas finie">
                <Button disabled className="self-start">
                  Valider ma feuille
                </Button>
              </Specimen>
              <Specimen label="Le site travaille : busy, le renard hoche la tête et le libellé dit ce qui se passe">
                <Button busy className="self-start">
                  Correction en cours…
                </Button>
              </Specimen>
              <Specimen label="Un lien qui a l’air d’un bouton : ButtonLink">
                <ButtonLink to="#boutons" variant="ghost" className="self-start">
                  Voir mes chapitres
                </ButtonLink>
              </Specimen>
              <Specimen label="Discret, et ce qui efface : variant text, danger (jamais en violet)">
                <div className="flex flex-wrap items-center gap-5">
                  <Button variant="text">Plus tard</Button>
                  <Button variant="danger">Supprimer mon compte</Button>
                </div>
              </Specimen>
              <Specimen label="Bouton-icône : un aria-label, que l’infobulle montre au survol et au clavier">
                <div className="flex flex-wrap items-center gap-4 pt-8">
                  <IconButton tone="night" />
                  <span className="rounded-m bg-paper px-2 py-1">
                    <IconButton tone="paper" />
                  </span>
                </div>
              </Specimen>
            </div>
          </DsSection>

          <DsSection
            id="etiquettes"
            title="Étiquettes"
            lead={
              <p>
                Une étiquette dit quelques mots, en 15 px gras, dans une pilule. Celle d’une matière
                prend sa couleur claire, sur le fond sombre.
              </p>
            }
          >
            <div className={grid2}>
              <Specimen label="Pill">
                <div className="flex flex-wrap gap-2">
                  <Pill>Feuille 2</Pill>
                  <Pill>3ème, brevet 2027</Pill>
                </div>
              </Specimen>
              <Specimen label="Étiquettes de matière : data-m, text-m-night">
                <div className="flex flex-wrap gap-2">
                  {SUBJECTS.map(([code, name]) => (
                    <SubjectChip key={code} subject={code} name={name} />
                  ))}
                </div>
              </Specimen>
            </div>
          </DsSection>

          <DsSection
            id="champs"
            title="Champs"
            lead={
              <p>
                Le libellé est au-dessus du champ, l’aide en dessous. Un champ obligatoire porte un
                astérisque. L’erreur vient du serveur et s’affiche sous le champ, en orange. Ce qui
                est choisi s’entoure de blanc.
              </p>
            }
          >
            <div className={grid2}>
              <Specimen label="TextField">
                <TextField
                  label="Ton adresse e-mail"
                  type="email"
                  required
                  hint="Celle que tu consultes souvent : tu y recevras tes liens de connexion."
                />
                <TextField
                  label="L’adresse e-mail d’un parent"
                  type="email"
                  defaultValue="maman@exemple"
                  error="Cette adresse n’est pas valide."
                />
              </Specimen>
              <Specimen label="CheckboxField, ChoiceCard">
                <CheckboxField defaultChecked>J’ai lu ce qu’on fait de mes données.</CheckboxField>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {[
                    ['3eme', '3ème', 'Brevet 2027'],
                    ['4eme', '4ème', 'Programme de 4ème'],
                  ].map(([code, name, detail]) => (
                    <ChoiceCard
                      key={code}
                      type="radio"
                      name="ds-track"
                      checked={track === code}
                      onChange={() => setTrack(code)}
                    >
                      <b className="font-head font-bold">{name}</b>{' '}
                      <span className="text-xs text-muted">{detail}</span>
                    </ChoiceCard>
                  ))}
                </div>
              </Specimen>
              <Specimen label="ChoiceChip : les jours de révision">
                <div className="flex flex-wrap gap-2">
                  {WEEKDAYS.map((d) => (
                    <ChoiceChip
                      key={d.code}
                      type="checkbox"
                      checked={days.includes(d.code)}
                      onChange={() =>
                        setDays((ds) =>
                          ds.includes(d.code) ? ds.filter((x) => x !== d.code) : [...ds, d.code],
                        )
                      }
                    >
                      {d.label}
                    </ChoiceChip>
                  ))}
                </div>
              </Specimen>
              <Specimen label="ChoiceTile : l’avatar ; StepDots : où l’on en est d’un parcours court">
                <StepDots current={1} total={2} />
                <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6">
                  {AVATARS.slice(0, 6).map((a) => (
                    <ChoiceTile
                      key={a.code}
                      type="radio"
                      name="ds-avatar"
                      aria-label={a.label}
                      checked={avatar === a.code}
                      onChange={() => setAvatar(a.code)}
                    >
                      <span aria-hidden="true">{a.emoji}</span>
                    </ChoiceTile>
                  ))}
                </div>
              </Specimen>
            </div>
          </DsSection>

          <DsSection
            id="aujourdhui"
            title="Aujourd’hui"
            lead={
              <p>
                Ce que l’élève voit en ouvrant Nitroz : sa semaine, ses deux séances du jour, sa
                série, et la récompense que ses parents ont prévue, s’il y en a une. Aucun habillage
                de jeu : pas de palier, de badge, de cadre ou de coffre. On compte en séances et en
                étoiles, ce que tout le monde comprend. Une récompense des parents se nomme par ce
                qu’elle est (« Choisir le film du soir ») et dit dans combien de séances elle
                arrive.
              </p>
            }
          >
            <DsBlock
              title="Compteur"
              lead={
                <p>
                  Dans l’en-tête, un seul compteur : les jours de révision d’affilée, avec une
                  coche.
                </p>
              }
            >
              <span className="inline-flex min-h-9 items-center gap-1.5 rounded-pill bg-fill-1 py-0 pr-3 pl-2.5 font-head font-bold tabular-nums">
                <CheckIcon className="size-4.5 text-accent-text" />
                <span aria-hidden="true">9</span>
                <span className="sr-only">Ta série : 9 jours de révision d’affilée</span>
              </span>
            </DsBlock>
            <DsBlock
              title="Barre de la semaine"
              lead={
                <p>
                  Une case par séance prévue cette semaine : deux par jour de révision. Elle se
                  remplit à chaque séance terminée, réussie ou non, et repart à zéro le lundi. La
                  phrase donne le compte, en séances. <code>WeekBar</code> trace autant de cases que
                  de séances prévues.
                </p>
              }
            >
              <div className="flex flex-col gap-3">
                <WeekBar done={6} planned={10} />
                <WeekBar done={10} planned={10} />
              </div>
            </DsBlock>
            <DsBlock
              title="Les deux séances du jour"
              lead={
                <p>
                  Les deux séances sont côte à côte, chacune sur sa carte. Celle à faire maintenant
                  est la carte blanche, avec le seul bouton violet. L’autre attend avec un simple
                  contour, sans bouton, ou montre qu’elle est faite avec ses étoiles. Pas de «
                  Séance 1 sur 2 » : on voit les deux cartes. Chaque séance terminée remplit une
                  case de la barre de la semaine.
                </p>
              }
            >
              <p className="mb-3 text-xs font-bold text-muted">En début de journée</p>
              <div className="grid items-start gap-4 md:grid-cols-2">
                <CurrentSessionCard session={MATHS_TODO} number={1} onStart={() => {}} />
                <NextSessionCard session={HISTORY_NEXT} number={2} />
              </div>
              <p className="mt-7 mb-3 text-xs font-bold text-muted">Après la première séance</p>
              <div className="grid items-start gap-4 md:grid-cols-2">
                <DoneSessionCard session={MATHS_DONE} number={1} />
                <CurrentSessionCard session={HISTORY_TODO} number={2} onStart={() => {}} />
              </div>
            </DsBlock>
            <DsBlock
              title="Série"
              lead={
                <p>
                  Un jour compte dès la première séance terminée. On peut manquer deux jours prévus
                  par semaine sans casser la série : la phrase dit combien il en reste, sans nom ni
                  icône à part.
                </p>
              }
            >
              <div className="max-w-sm">
                <StreakCard streak={STREAK} />
              </div>
            </DsBlock>
            <DsBlock
              title="Récompense des parents"
              lead={
                <p>
                  Si un parent en a prévu une : son nom, et dans combien de séances elle arrive. Une
                  petite carte calme ; elle ne passe en or que le jour où elle est atteinte, dans le
                  bilan de la séance.
                </p>
              }
            >
              <div className="max-w-sm">
                <RewardCard reward={{ label: 'Choisir le film du soir', sessionsLeft: 7 }} />
              </div>
            </DsBlock>
          </DsSection>

          <DsSection
            id="progression"
            title="Progression"
            lead={
              <p>
                Trois étoiles par chapitre : feuille 1, feuille 2, puis révision une semaine après.
                L’étoile en pointillés est celle qu’on peut gagner aujourd’hui. Les étoiles sont en
                or, la progression en violet.
              </p>
            }
          >
            <div className={grid2}>
              <Specimen label="Étoiles d’un chapitre : Stars">
                <div className="flex flex-wrap items-center gap-6.5">
                  <Stars count={0} goal={1} size={30} />
                  <Stars count={1} goal={2} size={30} />
                  <Stars count={2} goal={3} size={30} />
                  <Stars count={3} size={30} />
                </div>
              </Specimen>
              <Specimen label="Sur la carte blanche : onLight">
                <div className="flex flex-wrap items-center gap-6.5 rounded-m bg-quest px-4 py-3">
                  <Stars count={1} goal={2} size={26} onLight />
                  <Stars count={3} size={26} onLight />
                </div>
              </Specimen>
              <Specimen label="Nouvelle étoile, animée une seule fois : pop">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <Stars key={replay} count={2} pop={2} size={54} />
                  <Button variant="ghost" onClick={() => setReplay((n) => n + 1)}>
                    Rejouer
                  </Button>
                </div>
              </Specimen>
            </div>
          </DsSection>

          <DsSection
            id="seance"
            title="Séance"
            lead={
              <p>
                Les étapes de la séance, en haut : un fil de progression, pas des onglets. L’étape
                en cours est en blanc, les étapes faites sont cochées en vert. Une étape faite qu’on
                peut rouvrir (la fiche de cours) est un lien.
              </p>
            }
          >
            <Stepper
              steps={['Fiche de cours', 'Exercices', 'Résultat', 'Corrigé', 'Bilan']}
              current={1}
              links={['#seance']}
            />
            <DsBlock
              title="À revoir, en fin de séance"
              lead={
                <p>
                  Au corrigé, une carte nomme les questions à revoir, quatre au plus : c’est là
                  qu’on regarde d’abord.
                </p>
              }
            />
          </DsSection>

          <DsSection
            id="saisie"
            title="Saisie des réponses"
            lead={
              <p>
                L’élève remplit toute la feuille, puis la valide. Le bouton reste gris tant qu’il
                manque une réponse. Après validation, chaque question dit seulement « juste » ou « à
                revoir », jamais la bonne réponse, qui n’arrive qu’au corrigé. Les champs se placent
                dans le HTML de la feuille, à l’endroit de leur marque (<code>AnswerField</code>,{' '}
                <code>MathInput</code> pour les maths). Un choix multiple se coche en cases carrées
                ; un choix unique (un vrai/faux, <code>○</code> et <code>●</code> dans la fiche) en
                boutons ronds : cocher une option décoche l’autre, et les flèches passent de l’une à
                l’autre. Les ronds ont les états des cases : juste, à revoir, à revoir et modifiable
                (bordure en pointillés), en lecture seule.
              </p>
            }
          >
            <WorksheetDemo />
            <DsBlock title="Après validation">
              <div className="max-w-3xl">
                <CorrectedDemo />
              </div>
            </DsBlock>
            <DsBlock
              title="Au corrigé"
              lead={
                <p>
                  La feuille corrigée est la feuille elle-même (US-48). Sous une question à revoir
                  ou hors note, la réponse attendue (« Réponse : … ») ; pour un choix, la bonne
                  option marquée « bonne réponse ». Une question juste n’a rien de plus que son ✓.
                  Sous une question à revoir, le retour de la correction, jamais un indice.
                  L’explication de chaque exercice suit l’exercice ; « Erreurs fréquentes à
                  surveiller » ferme la feuille.
                </p>
              }
            >
              <div className="max-w-3xl">
                <AnswerKeyDemo />
              </div>
            </DsBlock>
            <DsBlock
              title="Au corrigé, pour l’adulte"
              lead={
                <p>
                  Sans les réponses de l’élève : chaque champ porte la réponse attendue, la bonne
                  option est cochée, les zones restent vides. « Pour le parent » suit les erreurs
                  fréquentes.
                </p>
              }
            >
              <div className="max-w-3xl">
                <AdultKeyDemo />
              </div>
            </DsBlock>
            <DsBlock
              title="Exposants et indices"
              lead={
                <p>
                  Un champ ou une zone marqué <code>formule</code> dans la fiche ouvre, quand il a
                  le focus, une barre de quatre boutons : « x² » et « x₂ » sont des interrupteurs,
                  relâchés par la première lettre ou espace tapée, par Échap ou en quittant le champ
                  ; « ⁺ » et « ⁻ » écrivent un signe en exposant. Avec une sélection, « x² » ou « x₂
                  » la convertit. Toucher un bouton laisse le focus dans le champ. Au clavier, la
                  barre est un seul arrêt de tabulation après le champ : ← et → passent d’un bouton
                  à l’autre. Sous un champ, elle flotte par-dessus la suite ; sous une zone, elle
                  prend sa place. Jamais en lecture seule.
                </p>
              }
            >
              <div className="max-w-3xl">
                <FormulaDemo />
              </div>
            </DsBlock>
          </DsSection>

          <DsSection
            id="note"
            title="Note et nouvel essai"
            lead={
              <>
                <p>
                  La note s’affiche en pourcentage avec le seuil de 80 %. En dessous, on ne refait
                  que les questions à revoir, trois essais au plus. Le corrigé complet vient après.
                </p>
                <p>
                  Sous le seuil, la carte dit « Encore un petit effort » et « Essai 2 sur 3 » ; les
                  réponses justes sont gardées. Au-dessus, la feuille est réussie et l’étoile
                  s’allume au bilan.
                </p>
              </>
            }
          >
            <div className={grid2}>
              <Specimen label="Pas encore">
                <p className="font-head text-xxl leading-none font-extrabold">67 %</p>
                <p className="text-xs text-muted">Essai 2 sur 3</p>
              </Specimen>
              <Specimen label="Réussi">
                <p className="font-head text-xxl leading-none font-extrabold">89 %</p>
                <div className="flex items-center gap-3.5 rounded-m bg-fill-1 px-4.5 py-3.5">
                  <Stars count={1} goal={2} size={24} />
                  <p className="text-xs text-muted">La 2e étoile s’allume au bilan.</p>
                </div>
              </Specimen>
            </div>
          </DsSection>

          <DsSection
            id="fiche"
            title="Fiche papier"
            lead={
              <p>
                Les fiches gardent les encadrés et les couleurs des PDF. Le papier redéfinit{' '}
                <code>--ink</code> et <code>--muted</code> : tout ce qui est dedans se lit en sombre
                sur clair. À l’écran, le titre d’un encadré est en casse normale avec une icône
                dessinée, et sa couleur est assombrie pour rester lisible ; le PDF imprimé garde ses
                capitales. La bulle d’un encadré ouvre son explication « comme si j’avais 5 ans ».
              </p>
            }
          >
            <div className="max-w-3xl">
              <Paper
                subject="maths"
                subjectName="Mathématiques"
                title={
                  <>
                    <span className="text-m tabular-nums">M01</span> · Calculs de base
                  </>
                }
                kind="Fiche de cours"
                html={LESSON_HTML}
                contentRef={lessonRef}
              >
                <ExplainBoxes contentRef={lessonRef} html={LESSON_HTML} />
              </Paper>
            </div>
          </DsSection>

          <DsSection
            id="icones"
            title="Icônes"
            lead={
              <p>
                Décoratives : le texte voisin porte le sens, et un bouton qui n’a qu’une icône a un{' '}
                <code>aria-label</code>. Un trait de 1,8 dans la couleur du texte ; l’étoile et le
                logo sont pleins.
              </p>
            }
          >
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]">
              {ICONS.map(([Icon, name, use, filled]) => (
                <li
                  key={name}
                  className="flex flex-col gap-2 rounded-m border border-line bg-night-2 p-3.5 text-xs"
                >
                  <Icon className={`size-7 text-ink ${filled ? 'fill-current' : ''}`} />
                  <code className="font-mono text-[.9em]">{name}</code>
                  <span className="text-muted">{use}</span>
                </li>
              ))}
            </ul>
          </DsSection>

          <DsSection
            id="mascotte"
            title="Mascotte"
            lead={
              <p>
                Le renard encourage l’élève : une pose par écran, debout derrière la carte qui suit
                le titre, jamais sur une ligne à lui. En séance, il se fait petit (la tête seule) ;
                sa tête est le logo de l’en-tête et le favicon, pour tous. Ailleurs, il n’apparaît
                pas dans l’espace des adultes ni dans l’administration. Image décorative (
                <code>alt=""</code>), il arrive une fois en montant (400 ms) et reste immobile ;
                rien quand l’appareil demande moins d’animations. Composant <code>Mascot</code>, et{' '}
                <code>MascotBehindCard</code> pour un titre et sa carte.
              </p>
            }
          >
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]">
              {MASCOT_POSES.map(([pose, use]) => (
                <li
                  key={pose}
                  className="flex flex-col items-start gap-2 rounded-m border border-line bg-night-2 p-3.5 text-xs"
                >
                  <Mascot pose={pose} size={pose === 'tete' ? 'head' : 'medium'} />
                  <code className="font-mono text-[.9em]">{pose}</code>
                  <span className="text-muted">{use}</span>
                </li>
              ))}
            </ul>
            <DsBlock
              title="Tailles"
              lead={
                <p>
                  En hauteur : <code>head</code> 48 px ; <code>medium</code> 96 px sur téléphone,
                  120 px au-delà ; <code>large</code> 120 puis 180 px (bilan, page introuvable) ;{' '}
                  <code>stage</code> 224 puis 320 px et <code>stageCompact</code> 160 puis 192 px
                  (derrière une carte) ; <code>hero</code> 320 puis 460 px (en tête de l’accueil).
                  Une pose entière ne descend jamais sous 96 px.
                </p>
              }
            >
              <div className="flex flex-wrap items-end gap-6">
                <Mascot pose="tete" size="head" />
                <Mascot pose="presente" size="medium" />
                <Mascot pose="etoile" size="large" />
              </div>
            </DsBlock>
            <DsBlock
              title="Derrière une carte"
              lead={
                <p>
                  Sur les pages de l’élève et les pages publiques, le titre se pose sur la carte qui
                  suit et le renard se tient derrière elle, comme à un comptoir : il est coupé net
                  au bord haut de la carte, quel que soit son fond, et il en sort en arrivant. Deux
                  tailles : <code>stage</code> (compte, page introuvable, bilan) et{' '}
                  <code>compact</code> (pages de travail). Sur une page de texte, le bord est un
                  simple trait ; au bilan, le renard se met au milieu (<code>center</code>). Tant
                  que la carte se charge, il attend (<code>ready</code>). L’accueil reprend l’idée
                  en grand derrière l’exemple d’exercice.
                </p>
              }
            >
              <div className="max-w-140">
                <MascotBehindCard
                  pose="presente"
                  heading={<p className="font-head text-xl font-extrabold">Se connecter</p>}
                >
                  <Card>
                    <p className="text-muted">Le contenu de la carte.</p>
                  </Card>
                </MascotBehindCard>
              </div>
            </DsBlock>
          </DsSection>

          <DsSection
            id="ton"
            title="Ton"
            lead={
              <p>
                On tutoie l’élève, on vouvoie les adultes qui le suivent. Phrases courtes, verbes
                simples. Le texte décrit ce qui se passe, il ne juge pas.
              </p>
            }
          >
            <div className="overflow-hidden rounded-m border border-line">
              <table className="w-full border-collapse text-left">
                <thead className="bg-fill-1 text-xs">
                  <tr>
                    <th scope="col" className="w-1/2 px-4 py-2.5">
                      On écrit
                    </th>
                    <th scope="col" className="px-4 py-2.5">
                      On évite
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {TONE.map(([write, avoid]) => (
                    <tr key={write} className="border-t border-line align-top">
                      <td className="px-4 py-3">{write}</td>
                      <td className="px-4 py-3 text-muted line-through decoration-redo/60">
                        {avoid}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <DsBlock
              title="Le code devant le titre"
              lead={
                <p>
                  Partout où un chapitre est nommé, son code le précède, dans la couleur de la
                  matière : on sait toujours où on en est. Sur le papier et sur la carte de la
                  séance, le code prend <code>text-m</code> ; sur le fond sombre,{' '}
                  <code>text-m-night</code>. L’étiquette de matière au-dessus ne répète pas le code.
                </p>
              }
            >
              <div className="grid items-start gap-4 md:grid-cols-2">
                <Card data-m="maths" className="flex flex-col gap-3">
                  <SubjectChip subject="maths" name="Mathématiques" />
                  <p className="font-head text-(length:--t-m) font-bold">
                    <span className="text-m-night tabular-nums">M05</span> · Calcul littéral
                  </p>
                </Card>
                <Paper
                  subject="francais"
                  subjectName="Français"
                  title={
                    <>
                      <span className="text-m tabular-nums">F02</span> · Fonctions dans la phrase
                    </>
                  }
                  kind="Fiche de cours"
                  html=""
                />
              </div>
            </DsBlock>
          </DsSection>
        </div>
      </div>
    </div>
  );
}

export const Component = DesignSystemPage;
