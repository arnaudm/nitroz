-- Un chapitre mis de côté (US-62). Les séances plutôt que les jours : un élève qui ne
-- révise pas tous les jours ne doit pas le retrouver après une seule séance de travail.

ALTER TABLE `chapter_progress`
  ADD COLUMN `set_aside_at` DATE NULL AFTER `due_on`,
  -- les séances terminées au moment du départ : le repère d'où se comptent les 7 suivantes
  ADD COLUMN `set_aside_after` SMALLINT UNSIGNED NULL AFTER `set_aside_at`;
