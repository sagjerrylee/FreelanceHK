ALTER TABLE `notification_preferences` ADD `jobRecommendations` int DEFAULT 1;--> statement-breakpoint
ALTER TABLE `notification_preferences` ADD `savedJobAlerts` int DEFAULT 1;--> statement-breakpoint
ALTER TABLE `notification_preferences` ADD `savedJobExpiring` int DEFAULT 1;--> statement-breakpoint
ALTER TABLE `notification_preferences` ADD `applicationUpdates` int DEFAULT 1;--> statement-breakpoint
ALTER TABLE `notification_preferences` ADD `messageNotifications` int DEFAULT 1;--> statement-breakpoint
ALTER TABLE `notification_preferences` ADD `inAppEnabled` int DEFAULT 1;--> statement-breakpoint
ALTER TABLE `notification_preferences` ADD `emailEnabled` int DEFAULT 1;--> statement-breakpoint
ALTER TABLE `notification_preferences` ADD `quietHoursEnabled` int DEFAULT 0;--> statement-breakpoint
ALTER TABLE `notification_preferences` ADD `quietHoursStart` varchar(5);--> statement-breakpoint
ALTER TABLE `notification_preferences` ADD `quietHoursEnd` varchar(5);--> statement-breakpoint
ALTER TABLE `notification_preferences` DROP COLUMN `jobAlerts`;