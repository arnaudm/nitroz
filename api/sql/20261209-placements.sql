-- Le bilan d'entrée (US-59) : un par élève, par parcours et par matière. Il vit hors de
-- `study_sessions`, qui porte un chapitre et donne une étoile : le bilan ne compte ni dans
-- la série, ni dans la semaine, ni dans les récompenses.

CREATE TABLE `placements` (
  `student_id`   INT          NOT NULL,
  `track`        VARCHAR(40)  NOT NULL,
  `subject`      VARCHAR(20)  NOT NULL,
  -- les chapitres remontés, figés à la fin : [{"exercise":4,"chapter":"M0b","cause":"slow"}]
  `raised`       TEXT         NULL,
  `started_at`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `finished_at`  DATETIME     NULL,
  PRIMARY KEY (`student_id`, `track`, `subject`),
  CONSTRAINT `placements_student` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
);

-- Une ligne par question présentée, même laissée vide : c'est ce qui dit qu'un exercice a
-- été vu, et permet de reprendre le bilan là où il s'est arrêté.
CREATE TABLE `placement_answers` (
  `student_id`   INT           NOT NULL,
  `track`        VARCHAR(40)   NOT NULL,
  `subject`      VARCHAR(20)   NOT NULL,
  -- l'identifiant écrit dans la marque : « ex4-b »
  `question_id`  VARCHAR(20)   NOT NULL,
  `exercise`     TINYINT       NOT NULL,
  `value`        TEXT          NULL,
  `correct`      TINYINT(1)    NULL,
  -- le temps de réponse ; NULL quand il n'a pas pu être mesuré, et rien n'est alors
  -- classé « reconstruit ». Jamais montré à l'élève (US-59).
  `response_ms`  INT UNSIGNED  NULL,
  PRIMARY KEY (`student_id`, `track`, `subject`, `question_id`),
  CONSTRAINT `placement_answers_placement` FOREIGN KEY (`student_id`, `track`, `subject`)
    REFERENCES `placements` (`student_id`, `track`, `subject`) ON DELETE CASCADE
);
