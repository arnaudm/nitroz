-- Modèle de données : docs/03-specs/modele-de-donnees.md
-- Le contenu (chapitres, questions) n'est pas en base : un chapitre est désigné
-- par son code (M05), une question par son identifiant (M05-f1-ex2-c).

-- Comptes

CREATE TABLE `users` (
  `id`                 INT           NOT NULL AUTO_INCREMENT,
  -- un adulte qui suit un élève est `follower` ; ce qu'il voit dépend de son
  -- niveau d'accès pour chaque élève (followers.access)
  `role`               ENUM('student', 'follower') NOT NULL,
  `email`              VARCHAR(255)  NOT NULL,
  `first_name`         VARCHAR(80)   NULL,
  `created_at`         DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `last_login_at`      DATETIME      NULL,
  -- dernière visite, au plus une fois par jour : sert à la suppression des comptes inactifs
  `last_seen_at`       DATETIME      NULL,
  -- avertissements avant suppression pour inactivité ; remis à NULL par une visite
  `deletion_warned_at`   DATETIME    NULL,
  `deletion_reminded_at` DATETIME    NULL,
  `track`              VARCHAR(40)   NULL,
  `avatar`             VARCHAR(20)   NULL,
  `parent_consent_at`  DATETIME      NULL,
  `onboarded_at`       DATETIME      NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email` (`email`)
);

CREATE TABLE `study_schedules` (
  `id`          INT   NOT NULL AUTO_INCREMENT,
  `student_id`  INT   NOT NULL,
  `days`        SET('mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun') NOT NULL,
  `since`       DATE  NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `study_schedules_student_since` (`student_id`, `since`),
  CONSTRAINT `study_schedules_student` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
);

CREATE TABLE `login_links` (
  `id`             INT       NOT NULL AUTO_INCREMENT,
  `user_id`        INT       NOT NULL,
  `token_hash`     CHAR(64)  NOT NULL,
  `code_hash`      CHAR(64)  NOT NULL,
  `code_attempts`  TINYINT   NOT NULL DEFAULT 0,
  `expires_at`     DATETIME  NOT NULL,
  `used_at`        DATETIME  NULL,
  `created_at`     DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `login_links_token_hash` (`token_hash`),
  KEY `login_links_expires_at` (`expires_at`),
  CONSTRAINT `login_links_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
);

-- Changement d'adresse : la nouvelle adresse ne remplace l'ancienne qu'une fois
-- confirmée par le lien envoyé dessus. Seule l'empreinte du jeton est gardée.
CREATE TABLE `email_changes` (
  `id`          INT           NOT NULL AUTO_INCREMENT,
  `user_id`     INT           NOT NULL,
  `new_email`   VARCHAR(255)  NOT NULL,
  `token_hash`  CHAR(64)      NOT NULL,
  `expires_at`  DATETIME      NOT NULL,
  `used_at`     DATETIME      NULL,
  `created_at`  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email_changes_token_hash` (`token_hash`),
  CONSTRAINT `email_changes_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
);

-- Famille

CREATE TABLE `followers` (
  `id`           INT           NOT NULL AUTO_INCREMENT,
  `student_id`   INT           NOT NULL,
  `user_id`      INT           NULL,
  `email`        VARCHAR(255)  NOT NULL,
  `access`       ENUM('full', 'encouragement') NOT NULL DEFAULT 'full',
  `consent`      TINYINT(1)    NOT NULL DEFAULT 0,
  -- relances du parent prévenu à l'inscription
  `reminders`    TINYINT       NOT NULL DEFAULT 0,
  `status`       ENUM('invited', 'accepted', 'removed') NOT NULL DEFAULT 'invited',
  `invited_by`   INT           NULL,
  `token_hash`   CHAR(64)      NULL,
  `expires_at`   DATETIME      NULL,
  `accepted_at`  DATETIME      NULL,
  `created_at`   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `followers_student_email` (`student_id`, `email`),
  UNIQUE KEY `followers_token_hash` (`token_hash`),
  KEY `followers_email` (`email`),
  CONSTRAINT `followers_student` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `followers_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `followers_invited_by` FOREIGN KEY (`invited_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
);

-- Séances

CREATE TABLE `study_sessions` (
  `id`              INT          NOT NULL AUTO_INCREMENT,
  `student_id`      INT          NOT NULL,
  `track`           VARCHAR(40)  NOT NULL,
  `chapter`         CHAR(3)      NOT NULL,
  `worksheet`       TINYINT      NOT NULL,
  `kind`            ENUM('new', 'retry', 'worksheet2', 'review') NOT NULL,
  `origin`          ENUM('suggested', 'subject', 'chosen') NOT NULL,
  `step`            ENUM('lesson', 'reminder', 'worksheet', 'result', 'answer_key', 'summary') NOT NULL,
  `started_at`      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lesson_read_at`  DATETIME     NULL,
  `finished_at`     DATETIME     NULL,
  `day`             DATE         NULL,
  `abandoned_at`    DATETIME     NULL,
  -- une seule séance en cours par élève : l'index unique ignore les NULL.
  -- Pas dérivée de student_id : MySQL refuse un CASCADE sur la base d'une colonne générée
  `ongoing`         TINYINT AS (IF(`finished_at` IS NULL AND `abandoned_at` IS NULL, 1, NULL)) STORED,
  PRIMARY KEY (`id`),
  UNIQUE KEY `study_sessions_ongoing` (`student_id`, `ongoing`),
  KEY `study_sessions_student_chapter` (`student_id`, `track`, `chapter`),
  KEY `study_sessions_student_day` (`student_id`, `day`),
  CONSTRAINT `study_sessions_student` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
);

CREATE TABLE `attempts` (
  `id`                INT         NOT NULL AUTO_INCREMENT,
  `study_session_id`  INT         NOT NULL,
  `number`            TINYINT     NOT NULL,
  `submitted_at`      DATETIME    NULL,
  `score`             TINYINT     NULL,
  `passed`            TINYINT(1)  NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `attempts_session_number` (`study_session_id`, `number`),
  CONSTRAINT `attempts_study_session` FOREIGN KEY (`study_session_id`) REFERENCES `study_sessions` (`id`) ON DELETE CASCADE
);

CREATE TABLE `answers` (
  `id`              INT           NOT NULL AUTO_INCREMENT,
  `attempt_id`      INT           NOT NULL,
  `question_ref`    VARCHAR(40)   NOT NULL,
  `question_label`  VARCHAR(255)  NOT NULL,
  `value`           TEXT          NULL,
  `correct`         TINYINT(1)    NULL,
  `graded_by`       ENUM('rule', 'ai', 'carried_over') NULL,
  `feedback`        TEXT          NULL,
  `updated_at`      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `answers_attempt_question` (`attempt_id`, `question_ref`),
  CONSTRAINT `answers_attempt` FOREIGN KEY (`attempt_id`) REFERENCES `attempts` (`id`) ON DELETE CASCADE
);

-- Progression

CREATE TABLE `chapter_progress` (
  `student_id`  INT          NOT NULL,
  `track`       VARCHAR(40)  NOT NULL,
  `chapter`     CHAR(3)      NOT NULL,
  `stars`       TINYINT      NOT NULL DEFAULT 0,
  `next_kind`   ENUM('new', 'retry', 'worksheet2', 'review') NULL,
  `due_on`      DATE         NULL,
  `started_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`student_id`, `track`, `chapter`),
  KEY `chapter_progress_student_due` (`student_id`, `due_on`),
  CONSTRAINT `chapter_progress_student` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
);

CREATE TABLE `confusions` (
  `id`                 INT           NOT NULL AUTO_INCREMENT,
  `student_id`         INT           NOT NULL,
  `track`              VARCHAR(40)   NOT NULL,
  `chapter`            CHAR(3)       NOT NULL,
  `box_ref`            VARCHAR(40)   NOT NULL,
  `box_label`          VARCHAR(255)  NOT NULL,
  `level`              TINYINT       NOT NULL,
  `created_at`         DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `seen_by_parent_at`  DATETIME      NULL,
  PRIMARY KEY (`id`),
  KEY `confusions_student_box` (`student_id`, `track`, `box_ref`),
  CONSTRAINT `confusions_student` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
);

-- Récompenses des parents

CREATE TABLE `rewards` (
  `id`                  INT          NOT NULL AUTO_INCREMENT,
  `student_id`          INT          NOT NULL,
  `label`               VARCHAR(60)  NOT NULL,
  `at_session`          INT          NOT NULL,
  `created_by`          INT          NULL,
  `created_at`          DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `reached_at`          DATETIME     NULL,
  `reached_session_id`  INT          NULL,
  `given_at`            DATETIME     NULL,
  PRIMARY KEY (`id`),
  KEY `rewards_student_at_session` (`student_id`, `at_session`),
  CONSTRAINT `rewards_student` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `rewards_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `rewards_reached_session` FOREIGN KEY (`reached_session_id`) REFERENCES `study_sessions` (`id`) ON DELETE SET NULL
);

-- Signalements d'erreur dans une fiche (US-38), listés dans l'administration (US-45).
-- La réponse donnée et l'attendue sont copiées au moment du signalement : la fiche
-- peut être corrigée depuis.
CREATE TABLE `error_reports` (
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
