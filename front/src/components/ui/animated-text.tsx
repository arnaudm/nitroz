import { Fragment } from 'react';

type AnimatedTextProps = {
  text: string;
  by?: 'word' | 'letter';
  // écart entre deux mots ou deux lettres, en ms
  step?: number;
  delay?: number;
};

const rise = 'inline-block motion-safe:animate-[rise_.55s_cubic-bezier(.2,1.3,.4,1)_both]';

// Un bloc qui monte à son tour ; --delay le décale (le raccourci animation écraserait animation-delay)
export const riseClass =
  'motion-safe:animate-[rise_.6s_cubic-bezier(.2,.9,.3,1)_var(--delay,0s)_both]';

// Une phrase qui apparaît mot à mot ou lettre à lettre, lue d'un bloc par les lecteurs d'écran
export function AnimatedText({ text, by = 'word', step = 40, delay = 0 }: AnimatedTextProps) {
  const words = text.split(' ');

  if (by === 'word') {
    return words.map((word, i) => (
      <Fragment key={i}>
        {i > 0 && ' '}
        <span className={rise} style={{ animationDelay: `${delay + i * step}ms` }}>
          {word}
        </span>
      </Fragment>
    ));
  }

  // Une lettre par span : sans le texte caché, certains lecteurs d'écran épelleraient
  let n = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <Fragment key={i}>
            {i > 0 && ' '}
            <span className="inline-block whitespace-nowrap">
              {[...word].map((letter, j) => (
                <span
                  key={j}
                  className={rise}
                  style={{ animationDelay: `${delay + n++ * step}ms` }}
                >
                  {letter}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </>
  );
}
