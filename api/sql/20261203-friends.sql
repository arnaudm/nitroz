-- Les amis (US-53) : chaque élève a un code de lien d'ami, et deux élèves amis
-- partagent une ligne de `friendships`, le plus petit identifiant d'abord.
-- Le code des élèves déjà inscrits est créé par l'API à leur première visite de « Mes amis ».
ALTER TABLE `users`
  ADD COLUMN `friend_code` CHAR(6) NULL AFTER `avatar`,
  ADD UNIQUE KEY `users_friend_code` (`friend_code`);

CREATE TABLE `friendships` (
  `id`          INT       NOT NULL AUTO_INCREMENT,
  `student_id`  INT       NOT NULL,
  `friend_id`   INT       NOT NULL,
  `created_at`  DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `friendships_pair` (`student_id`, `friend_id`),
  KEY `friendships_friend` (`friend_id`),
  CONSTRAINT `friendships_student` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `friendships_friend` FOREIGN KEY (`friend_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
);
