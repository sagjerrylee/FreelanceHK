ALTER TABLE `applications` ADD `proposedRateCurrency` varchar(3) DEFAULT 'HKD';--> statement-breakpoint
ALTER TABLE `applications` DROP COLUMN `estimatedDuration`;