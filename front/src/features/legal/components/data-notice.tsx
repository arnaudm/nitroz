// « Tes données » : le même texte sert la fenêtre de l'inscription et, plus
// tard, la page de confidentialité.
const h2 = 'mt-5 mb-1.5 font-head text-(length:--t-m) font-medium';
const list = 'list-disc space-y-1 pl-5';

export function DataNotice({ titleId }: { titleId?: string }) {
  return (
    <div className="text-muted [&_li]:text-ink [&_p]:text-ink">
      <h1 id={titleId} className="mb-3 font-head text-l font-extrabold text-ink">
        Tes données
      </h1>
      <p>
        En bref : on garde le minimum pour que tu puisses réviser et que tes parents puissent
        suivre, si tu les invites. Pas de publicité, rien n’est vendu.
      </p>
      <h2 className={h2}>Ce qu’on garde</h2>
      <ul className={list}>
        <li>Ton prénom et ton adresse e-mail.</li>
        <li>Tes séances : dates, réponses aux feuilles, notes, étoiles.</li>
        <li>Les adresses des personnes que tu invites.</li>
      </ul>
      <h2 className={h2}>Qui les voit</h2>
      <ul className={list}>
        <li>Toi.</li>
        <li>Un parent que tu as invité : tes séances, tes réponses, les corrections.</li>
        <li>Un proche que tu as invité : tes étoiles et ta série, pas tes réponses.</li>
      </ul>
      <h2 className={h2}>La correction par IA</h2>
      <p>
        Les réponses rédigées sont envoyées à un service d’intelligence artificielle pour être
        corrigées : un modèle Mistral, hébergé chez OVH. On n’envoie que la réponse et la question,
        jamais ton nom ni ton adresse.
      </p>
      <h2 className={h2}>Ton parent est prévenu</h2>
      <p>
        À ton inscription, le parent que tu indiques reçoit un e-mail. Il peut confirmer son accord
        et suivre tes révisions, ou demander la suppression de ton compte.
      </p>
      <h2 className={h2}>Combien de temps</h2>
      <p>
        Tant que ton compte existe. Sans connexion pendant 6 mois, il est supprimé, après un e-mail
        pour te prévenir.
      </p>
      <h2 className={h2}>Tes droits</h2>
      <p>
        Tu peux tout voir et tout supprimer depuis ton compte. Pour une question :{' '}
        <a href="mailto:contact@nitroz.fr" className="text-ink underline underline-offset-[3px]">
          contact@nitroz.fr
        </a>
        .
      </p>
    </div>
  );
}
