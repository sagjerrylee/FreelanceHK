CREATE TABLE `job_recommendations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`freelancerId` int NOT NULL,
	`jobId` int NOT NULL,
	`matchScore` int NOT NULL,
	`matchReasons` json,
	`emailSent` int DEFAULT 0,
	`isViewed` int DEFAULT 0,
	`isClicked` int DEFAULT 0,
	`isApplied` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `job_recommendations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notification_preferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`jobAlerts` int DEFAULT 1,
	`minMatchScore` int DEFAULT 60,
	`alertFrequency` enum('immediate','daily','weekly','never') DEFAULT 'immediate',
	`preferredCategories` json,
	`preferredLocationTypes` json,
	`minBudget` decimal(10,2),
	`budgetCurrency` varchar(3) DEFAULT 'HKD',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `notification_preferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `notification_preferences_userId_unique` UNIQUE(`userId`)
);
