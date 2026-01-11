CREATE TABLE `typing_status` (
	`id` int AUTO_INCREMENT NOT NULL,
	`conversationId` int NOT NULL,
	`userId` int NOT NULL,
	`lastTypingAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `typing_status_id` PRIMARY KEY(`id`)
);
