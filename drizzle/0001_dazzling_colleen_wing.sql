CREATE TABLE `applications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`jobId` int NOT NULL,
	`freelancerId` int NOT NULL,
	`coverLetter` text,
	`proposedRate` decimal(10,2),
	`estimatedDuration` varchar(100),
	`status` enum('pending','reviewed','shortlisted','accepted','rejected') DEFAULT 'pending',
	`matchScore` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `applications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `freelancer_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(200),
	`introduction` text,
	`experience` text,
	`hourlyRate` decimal(10,2),
	`location` varchar(200),
	`availability` enum('available','busy','unavailable') DEFAULT 'available',
	`portfolioUrl` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `freelancer_profiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `freelancer_profiles_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `freelancer_skills` (
	`id` int AUTO_INCREMENT NOT NULL,
	`freelancerId` int NOT NULL,
	`skillId` int NOT NULL,
	`proficiencyLevel` enum('beginner','intermediate','advanced','expert') DEFAULT 'intermediate',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `freelancer_skills_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `job_skills` (
	`id` int AUTO_INCREMENT NOT NULL,
	`jobId` int NOT NULL,
	`skillId` int NOT NULL,
	`importance` enum('required','preferred','nice_to_have') DEFAULT 'required',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `job_skills_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `jobs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`clientId` int NOT NULL,
	`title` varchar(200) NOT NULL,
	`description` text NOT NULL,
	`requirements` text,
	`budgetMin` decimal(10,2),
	`budgetMax` decimal(10,2),
	`budgetType` enum('hourly','fixed') DEFAULT 'fixed',
	`location` varchar(200),
	`locationType` enum('remote','onsite','hybrid') DEFAULT 'remote',
	`timeframeStart` timestamp,
	`timeframeEnd` timestamp,
	`duration` varchar(100),
	`status` enum('draft','open','in_progress','completed','cancelled') DEFAULT 'open',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `jobs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `skills` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`category` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `skills_id` PRIMARY KEY(`id`),
	CONSTRAINT `skills_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `userType` enum('client','freelancer');