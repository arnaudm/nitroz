// « Tes données » : le même texte sert la fenêtre de l'inscription et la page de confidentialité
const h2 = 'mt-5 mb-1.5 font-head text-(length:--t-m) font-medium';
const list = 'list-disc space-y-1 pl-5';

// La page de confidentialité pose son propre titre, avec le renard
export function DataNotice({ titleId, titled = true }: { titleId?: string; titled?: boolean }) {
  return (
    <div className="text-muted [&_li]:text-ink [&_p]:text-ink">
      {titled && (
        <h1 id={titleId} className="mb-3 font-head text-l font-extrabold text-ink">
          Tes données
        </h1>
      )}
      <p>
        En bref : on garde le minimum pour que tu puisses réviser et que tes parents puissent
        suivre, si tu les invites. Pas de publicité, rien n’est vendu.
      </p>
      <h2 className={h2}>Ce qu’on garde</h2>
      <ul className={list}>
        <li>Ton prénom et ton adresse e-mail.</li>
        <li>Tes séances : dates, réponses aux feuilles, notes, étoiles.</li>
        <li>
          Le bilan du début : tes réponses, et le temps que tu as mis à répondre. Ça sert à savoir
          par où commencer, jamais à te noter ni à te presser.
        </li>
        <li>Les adresses des personnes que tu invites.</li>
        <li>Tes amis sur Nitroz, que tu ajoutes par ton lien d’ami ou son code.</li>
        <li>Les erreurs que tu signales dans une fiche, avec ton message.</li>
      </ul>
      <h2 className={h2}>Qui les voit</h2>
      <ul className={list}>
        <li>Toi.</li>
        <li>
          Un adulte en suivi complet, comme le parent que tu indiques à l’inscription : tes séances,
          tes réponses, les corrections, et ce que le bilan du début a mis en tête de ton parcours.
          Jamais le temps que tu as mis.
        </li>
        <li>
          Un adulte en encouragement : ta semaine, ta série, tes chapitres et leurs étoiles, pas tes
          réponses.
        </li>
        <li>
          Tes amis sur Nitroz : ton prénom, ton avatar, le nombre de séances de ta semaine et ta
          série. Jamais tes notes ni tes réponses. Un adulte en suivi complet voit le prénom de tes
          amis.
        </li>
        <li>
          L’éditeur de Nitroz peut consulter les informations de ton compte (adresse, prénom,
          classe, dates d’activité) pour t’aider en cas de problème, par exemple corriger une
          adresse mal tapée. Il ne lit pas tes réponses.
        </li>
      </ul>
      <h2 className={h2}>Nos prestataires</h2>
      <p>
        Tes données ne sont jamais vendues ni cédées. Seuls nos prestataires techniques
        (hébergement, envoi des e-mails, correction par IA) les traitent, pour nous et uniquement
        pour faire marcher le site.
      </p>
      <h2 className={h2}>La correction par IA</h2>
      <p>
        Les réponses rédigées sont envoyées à un service d’intelligence artificielle pour être
        corrigées : un modèle open source, hébergé chez OVH. On n’envoie que la réponse et la
        question, jamais ton nom ni ton adresse.
      </p>
      <h2 className={h2}>Ton parent est prévenu</h2>
      <p>
        À ton inscription, le parent que tu indiques reçoit un e-mail. Il peut confirmer son accord
        et suivre tes révisions, ou demander la suppression de ton compte.
      </p>
      <h2 className={h2}>Où elles sont</h2>
      <p>
        Elles sont hébergées chez Hetzner, en Allemagne. Les e-mails partent par Mandrill, aux
        États-Unis.
      </p>
      <h2 className={h2}>Combien de temps</h2>
      <p>
        Tant que ton compte existe. Sans venir sur le site pendant 6 mois, il est supprimé, après un
        e-mail pour te prévenir.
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
