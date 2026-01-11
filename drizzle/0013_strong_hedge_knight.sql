CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('saved_job_closed','saved_job_filled','saved_job_expiring','job_recommendation','application_status','new_message','system') NOT NULL,
	`title` varchar(200) NOT NULL,
	`message` text NOT NULL,
	`jobId` int,
	`applicationId` int,
	`isRead` int DEFAULT 0,
	`link` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `saved_job_notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`savedJobId` int NOT NULL,
	`notificationType` enum('expiring_soon','closed','filled') NOT NULL,
	`sentAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `saved_job_notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `jobs` ADD `deadline` timestamp;