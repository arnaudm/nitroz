-- Signalements d'erreur dans une fiche (US-38), listés dans l'administration (US-45).
-- La réponse donnée et l'attendue sont copiées au moment du signalement : la fiche
-- peut être corrigée depuis.
-- IF NOT EXISTS : les bases de développement l'ont reçue de 20261124-init.sql.
CREATE TABLE IF NOT EXISTS `error_reports` (
  `id`               INT            NOT NULL AUTO_INCREMENT,
  `user_id`          INT            NOT NULL,
  `track`            VARCHAR(40)    NOT NULL,
  `chapter`          CHAR(3)        NOT NULL,
  `sheet`            VARCHAR(10)    NOT NULL,
  `question_ref`     VARCHAR(40)    NULL,
  `question_label`   VARCHAR(255)   NULL,
  `given_answer`     VARCHAR(5000)  NULL,
  `expected_answer`  VARCHAR(1000)  NULL,
  `message`          VARCHAR(2000)  NOT NULL DEFAULT '',
  `created_at`       DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `handled_at`       DATETIME       NULL,
  PRIMARY KEY (`id`),
  KEY `error_reports_user_created` (`user_id`, `created_at`),
  KEY `error_reports_created` (`created_at`),
  CONSTRAINT `error_reports_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
);
