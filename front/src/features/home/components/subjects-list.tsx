import type { Subject } from '@/features/tracks/types';

// Une ligne par matière, un point par chapitre ; les points s'allument en vague, matière après matière
export function SubjectsList({ subjects }: { subjects: Subject[] }) {
  return (
    <ul className="mt-2 flex flex-col">
      {subjects.map((subject, row) => (
        <li
          key={subject.code}
          data-m={subject.code}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-line py-3.5 sm:grid-cols-[170px_120px_minmax(0,1fr)]"
        >
          <b className="text-m-night">{subject.name}</b>
          <small className="text-xs text-muted">
            {subject.chapters.length} {subject.chapters.length > 1 ? 'chapitres' : 'chapitre'}
          </small>
          <span className="col-span-full flex flex-wrap gap-1.5 sm:col-span-1" aria-hidden="true">
            {subject.chapters.map((chapter, i) => (
              <i
                key={chapter.code}
                title={`${chapter.code} · ${chapter.name}`}
                className="size-2.5 rounded-[3px] bg-m-night opacity-75 motion-safe:animate-[dot_.35s_cubic-bezier(.3,1.5,.5,1)_both]"
                style={{ animationDelay: `${row * 110 + Math.min(i * 30, 600)}ms` }}
              />
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}
