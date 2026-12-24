CREATE TABLE `login_attempts` (
	`address` text PRIMARY KEY NOT NULL,
	`attempts` integer NOT NULL,
	`first_attempt_at` integer NOT NULL
);
