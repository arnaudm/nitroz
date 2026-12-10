-- Le compte rattaché (US-58) : un élève sans adresse, créé et porté par un adulte.
-- Il n'entre que par lui, et la cascade l'emporte quand l'adulte s'en va.
-- Un index unique MySQL accepte plusieurs NULL : deux comptes rattachés coexistent.
ALTER TABLE `users`
  MODIFY COLUMN `email` VARCHAR(255) NULL,
  ADD COLUMN `linked_to` INT NULL AFTER `parent_consent_at`,
  ADD CONSTRAINT `users_linked_to` FOREIGN KEY (`linked_to`) REFERENCES `users` (`id`) ON DELETE CASCADE;
