import { useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { Button } from '@/components/ui/button';
import { Paper } from '@/components/ui/paper';
import { AnswerField } from '@/features/study-sessions/components/answer-field';
import { CorrectedSheet } from '@/features/study-sessions/components/corrected-sheet';
import { isFilled } from '@/features/study-sessions/types';
import type { AnswerValue } from '@/features/study-sessions/types';
import { useFieldSlots } from '@/features/study-sessions/use-field-slots';

import { KeySheet } from '@/features/study-sessions/components/key-sheet';

import {
  ADULT_KEY_HTML,
  ANSWER_KEY,
  CORRECTED,
  KEY_RESULT,
  FORMULA_HTML,
  FORMULA_QUESTIONS,
  QUESTIONS,
  STUDY_SESSION,
  WORKSHEET,
} from '../samples';
import { Specimen } from './ds-section';

const title = (
  <>
    <span className="text-m tabular-nums">M02</span> · Puissances
  </>
);

// La feuille à remplir : les vrais champs, placés dans le HTML de la feuille
export function WorksheetDemo() {
  const contentRef = useRef<HTMLDivElement>(null);
  // les boutons ronds d'un choix unique se groupent par feuille
  const sheet = useId();
  const slots = useFieldSlots(contentRef, WORKSHEET.html);
  const [answers, setAnswers] = useState<Record<string, AnswerValue | null>>({
    'ds-ex1-a': '-24',
    'ds-ex2-a': 'Shoah',
  });
  const filled = QUESTIONS.filter((q) => isFilled(q, answers[q.ref])).length;
  const byRef = new Map(QUESTIONS.map((q) => [q.ref, q]));

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <Paper
        subject="maths"
        subjectName="Mathématiques"
        title={title}
        kind="Feuille d’exercices 1"
        html={WORKSHEET.html}
        contentRef={contentRef}
      >
        {slots.map((slot) => {
          const question = byRef.get(slot.ref);
          return (
            question &&
            createPortal(
              <AnswerField
                question={question}
                group={`${sheet}${slot.ref}`}
                value={answers[slot.ref]}
                option={slot.option}
                optionLabel={slot.optionLabel}
                onChange={(value) => setAnswers((a) => ({ ...a, [slot.ref]: value }))}
              />,
              slot.element,
              `${slot.ref}-${slot.option ?? ''}`,
            )
          );
        })}
      </Paper>
      <Specimen label="Avant de valider" className="lg:sticky lg:top-24">
        <p aria-live="polite" className="font-head font-bold">
          {filled} {filled > 1 ? 'réponses' : 'réponse'} sur {QUESTIONS.length}
        </p>
        <Button disabled={filled < QUESTIONS.length}>Valider ma feuille</Button>
        <p className="text-muted">
          Les réponses vides sont entourées. Tu peux revenir sur toutes tes réponses tant que tu
          n’as pas validé.
        </p>
      </Specimen>
    </div>
  );
}

// La même feuille après validation : juste ou à revoir, jamais la bonne réponse. Une
// question à revoir se corrige sur place tant qu'il reste un essai (editable).
export function CorrectedDemo() {
  const [answers, setAnswers] = useState(CORRECTED.worksheet.answers);
  return (
    <CorrectedSheet
      session={STUDY_SESSION}
      worksheet={CORRECTED.worksheet}
      result={CORRECTED.result}
      onShowLesson={() => {}}
      editable={new Set(CORRECTED.result.editable)}
      answers={answers}
      onChange={(ref, value) => setAnswers((a) => ({ ...a, [ref]: value }))}
    />
  );
}

// « Je pense que ma réponse est juste », sans envoi
function reportDemo() {
  return (
    <button type="button" className="text-xs font-bold underline underline-offset-4">
      Je pense que ma réponse est juste
    </button>
  );
}

// La feuille corrigée de l'élève (US-48) : la réponse attendue sous ce qui n'est pas juste,
// l'explication sous chaque exercice
export function AnswerKeyDemo() {
  return (
    <CorrectedSheet
      session={{ ...STUDY_SESSION, step: 'answer_key', result: KEY_RESULT }}
      worksheet={CORRECTED.worksheet}
      result={KEY_RESULT}
      answerKey={ANSWER_KEY}
      questionAction={reportDemo}
    />
  );
}

// La feuille corrigée de l'adulte : les réponses attendues dans les champs, sans celles de
// l'élève, « Pour le parent » en fin de feuille
export function AdultKeyDemo() {
  return (
    <KeySheet
      subject="maths"
      subjectName="Mathématiques"
      title={title}
      kind="Feuille d’exercices 1, corrigée"
      html={ADULT_KEY_HTML}
      questions={QUESTIONS}
      calculator={false}
      expected={ANSWER_KEY.expected}
    />
  );
}

// « formule » : la barre des exposants et des indices s'ouvre quand le champ a le focus
export function FormulaDemo() {
  const contentRef = useRef<HTMLDivElement>(null);
  const slots = useFieldSlots(contentRef, FORMULA_HTML);
  const [answers, setAnswers] = useState<Record<string, string>>({ 'ds-f-ex2-a': 'C + O₂ → ' });
  const byRef = new Map(FORMULA_QUESTIONS.map((q) => [q.ref, q]));
  return (
    <Paper
      subject="physique-chimie"
      subjectName="Physique-chimie"
      title={
        <>
          <span className="text-m tabular-nums">P04</span> · Transformations chimiques
        </>
      }
      kind="Feuille d’exercices 1"
      html={FORMULA_HTML}
      contentRef={contentRef}
    >
      {slots.map((slot) => {
        const question = byRef.get(slot.ref);
        return (
          question &&
          createPortal(
            <AnswerField
              question={question}
              value={answers[slot.ref] ?? ''}
              onChange={(value) =>
                setAnswers((a) => ({ ...a, [slot.ref]: typeof value === 'string' ? value : '' }))
              }
            />,
            slot.element,
            slot.ref,
          )
        );
      })}
    </Paper>
  );
}
