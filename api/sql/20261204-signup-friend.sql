-- L'ami du lien d'inscription (US-53) : l'amitié n'est créée qu'au premier lien de
-- connexion, quand l'adresse est prouvée ; une adresse inventée ne fait pas d'ami
ALTER TABLE `users`
  ADD COLUMN `signup_friend_id` INT NULL AFTER `friend_code`,
  ADD CONSTRAINT `users_signup_friend` FOREIGN KEY (`signup_friend_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;
