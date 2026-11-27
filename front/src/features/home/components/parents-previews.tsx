import { CheckIcon, GiftIcon, StarIcon } from '@/components/ui/icons';

const card = 'flex flex-col gap-4 rounded-(--r-l) p-6 sm:p-7';

// Une récompense prévue par les parents, en exemple : six séances faites sur dix
export function RewardPreview() {
  return (
    <div className={`${card} border border-gold-edge bg-reward-bg`}>
      <div>
        <small className="text-xs text-reward-ink">Exemple</small>
        <b className="mt-1 flex items-center gap-2 font-head text-(length:--t-m) font-bold text-reward-ink">
          <GiftIcon className="size-6 flex-none text-gold" />
          Une sortie ciné
        </b>
      </div>
      <div>
        <div aria-hidden="true" className="grid grid-cols-10 gap-1.5">
          {Array.from({ length: 10 }, (_, i) => (
            <i
              key={i}
              className={`h-3 rounded-pill ${i < 6 ? 'bg-gold motion-safe:animate-[dot_.35s_cubic-bezier(.3,1.5,.5,1)_both]' : 'bg-fill-2'}`}
              style={{ animationDelay: `${200 + i * 90}ms` }}
            />
          ))}
        </div>
        <p className="mt-2.5 font-bold text-reward-ink">Plus que 4 séances</p>
      </div>
      <p className="text-muted">
        Tes parents peuvent prévoir une vraie récompense : un film, une sortie. Tu vois combien de
        séances il te reste pour l’avoir.
      </p>
    </div>
  );
}

const FEED = [
  { Icon: CheckIcon, color: 'text-ok', text: '2 séances faites aujourd’hui' },
  { Icon: StarIcon, color: 'fill-gold', text: 'Une étoile gagnée en maths' },
];

// Ce que voit un parent, en exemple : les séances du jour et les étoiles gagnées
export function FollowPreview() {
  return (
    <div className={`${card} border border-line bg-card`}>
      <small className="text-xs text-muted">Ce que voient tes parents</small>
      <ul className="flex flex-col gap-2.5">
        {FEED.map(({ Icon, color, text }, i) => (
          <li
            key={text}
            className="flex items-center gap-3 rounded-m bg-fill-1 px-3.5 py-3 font-bold motion-safe:animate-[rise_.5s_cubic-bezier(.2,.9,.3,1)_both]"
            style={{ animationDelay: `${300 + i * 250}ms` }}
          >
            <Icon className={`size-6 flex-none ${color}`} />
            {text}
          </li>
        ))}
      </ul>
      <p className="text-muted">
        À l’inscription, tu donnes l’e-mail d’un parent. Il voit tes séances, tes étoiles et tes
        réponses. Tes grands-parents aussi peuvent suivre, si tu les invites.
      </p>
    </div>
  );
}
