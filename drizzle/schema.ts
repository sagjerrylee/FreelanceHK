import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, json } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with userType for role-based access control.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  /** User type: client posts jobs, freelancer applies to jobs */
  userType: mysqlEnum("userType", ["client", "freelancer"]),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Freelancer profiles with self-introduction and experience
 */
export const freelancerProfiles = mysqlTable("freelancer_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  title: varchar("title", { length: 200 }),
  introduction: text("introduction"),
  experience: text("experience"),
  hourlyRate: decimal("hourlyRate", { precision: 10, scale: 2 }),
  location: varchar("location", { length: 200 }),
  availability: mysqlEnum("availability", ["available", "busy", "unavailable"]).default("available"),
  portfolioUrl: varchar("portfolioUrl", { length: 500 }),
  /** Profile picture URL stored in S3 */
  profilePicture: varchar("profilePicture", { length: 500 }),
  /** Preferred job categories as JSON array of category IDs */
  preferredJobCategories: json("preferredJobCategories").$type<string[]>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FreelancerProfile = typeof freelancerProfiles.$inferSelect;
export type InsertFreelancerProfile = typeof freelancerProfiles.$inferInsert;

/**
 * Skills that freelancers can have
 */
export const skills = mysqlTable("skills", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  category: varchar("category", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Skill = typeof skills.$inferSelect;
export type InsertSkill = typeof skills.$inferInsert;

/**
 * Junction table for freelancer skills (many-to-many)
 */
export const freelancerSkills = mysqlTable("freelancer_skills", {
  id: int("id").autoincrement().primaryKey(),
  freelancerId: int("freelancerId").notNull(),
  skillId: int("skillId").notNull(),
  proficiencyLevel: mysqlEnum("proficiencyLevel", ["beginner", "intermediate", "advanced", "expert"]).default("intermediate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FreelancerSkill = typeof freelancerSkills.$inferSelect;
export type InsertFreelancerSkill = typeof freelancerSkills.$inferInsert;

/**
 * Jobs posted by clients
 */
export const jobs = mysqlTable("jobs", {
  id: int("id").autoincrement().primaryKey(),
  clientId: int("clientId").notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  /** Main job category (mandatory) */
  category: varchar("category", { length: 100 }).notNull(),
  /** Sub-category (optional, depends on main category) */
  subCategory: varchar("subCategory", { length: 100 }),
  requirements: text("requirements"),
  budgetMin: decimal("budgetMin", { precision: 10, scale: 2 }),
  budgetMax: decimal("budgetMax", { precision: 10, scale: 2 }),
  budgetType: mysqlEnum("budgetType", ["hourly", "fixed"]).default("fixed"),
  /** Currency for budget (default: HKD) */
  currency: varchar("currency", { length: 3 }).default("HKD"),
  location: varchar("location", { length: 200 }),
  locationType: mysqlEnum("locationType", ["remote", "onsite", "hybrid"]).default("remote"),
  timeframeStart: timestamp("timeframeStart"),
  timeframeEnd: timestamp("timeframeEnd"),
  duration: varchar("duration", { length: 100 }),
  /** Application deadline for the job */
  deadline: timestamp("deadline"),
  status: mysqlEnum("status", ["draft", "open", "closed", "in_progress", "completed", "cancelled"]).default("open"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Job = typeof jobs.$inferSelect;
export type InsertJob = typeof jobs.$inferInsert;

/**
 * Required skills for jobs (many-to-many)
 */
export const jobSkills = mysqlTable("job_skills", {
  id: int("id").autoincrement().primaryKey(),
  jobId: int("jobId").notNull(),
  skillId: int("skillId").notNull(),
  importance: mysqlEnum("importance", ["required", "preferred", "nice_to_have"]).default("required"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type JobSkill = typeof jobSkills.$inferSelect;
export type InsertJobSkill = typeof jobSkills.$inferInsert;

/**
 * Job applications from freelancers
 */
export const applications = mysqlTable("applications", {
  id: int("id").autoincrement().primaryKey(),
  jobId: int("jobId").notNull(),
  freelancerId: int("freelancerId").notNull(),
  coverLetter: text("coverLetter"),
  proposedRate: decimal("proposedRate", { precision: 10, scale: 2 }),
  /** Currency for proposed rate (default: HKD) */
  proposedRateCurrency: varchar("proposedRateCurrency", { length: 3 }).default("HKD"),
  status: mysqlEnum("status", ["pending", "reviewed", "shortlisted", "accepted", "rejected", "withdrawn"]).default("pending"),
  matchScore: int("matchScore"),
  /** Message from client to the applicant */
  clientMessage: text("clientMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Application = typeof applications.$inferSelect;
export type InsertApplication = typeof applications.$inferInsert;

/**
 * Conversations between users (client-freelancer messaging)
 */
export const conversations = mysqlTable("conversations", {
  id: int("id").autoincrement().primaryKey(),
  /** First participant (usually the one who initiated) */
  participant1Id: int("participant1Id").notNull(),
  /** Second participant */
  participant2Id: int("participant2Id").notNull(),
  /** Optional reference to a job for context */
  jobId: int("jobId"),
  /** Optional reference to an application for context */
  applicationId: int("applicationId"),
  /** Last message preview for quick display */
  lastMessagePreview: varchar("lastMessagePreview", { length: 200 }),
  lastMessageAt: timestamp("lastMessageAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = typeof conversations.$inferInsert;

/**
 * Messages within conversations
 */
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  conversationId: int("conversationId").notNull(),
  senderId: int("senderId").notNull(),
  content: text("content").notNull(),
  /** Whether the message has been read by the recipient */
  isRead: int("isRead").default(0),
  /** Timestamp when the message was read by the recipient */
  readAt: timestamp("readAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

/**
 * Typing status for real-time typing indicators in conversations
 * Uses short TTL - status expires after a few seconds of inactivity
 */
export const typingStatus = mysqlTable("typing_status", {
  id: int("id").autoincrement().primaryKey(),
  conversationId: int("conversationId").notNull(),
  userId: int("userId").notNull(),
  /** Timestamp of last typing activity */
  lastTypingAt: timestamp("lastTypingAt").defaultNow().notNull(),
});

export type TypingStatus = typeof typingStatus.$inferSelect;
export type InsertTypingStatus = typeof typingStatus.$inferInsert;

/**
 * Job recommendations sent to freelancers
 * Tracks AI-matched job recommendations and their status
 */
export const jobRecommendations = mysqlTable("job_recommendations", {
  id: int("id").autoincrement().primaryKey(),
  freelancerId: int("freelancerId").notNull(),
  jobId: int("jobId").notNull(),
  /** AI-calculated match score (0-100) */
  matchScore: int("matchScore").notNull(),
  /** Reasons for the match as JSON array */
  matchReasons: json("matchReasons").$type<string[]>(),
  /** Whether the recommendation email was sent */
  emailSent: int("emailSent").default(0),
  /** Whether the freelancer has viewed this recommendation */
  isViewed: int("isViewed").default(0),
  /** Whether the freelancer clicked through to the job */
  isClicked: int("isClicked").default(0),
  /** Whether the freelancer applied to this job */
  isApplied: int("isApplied").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type JobRecommendation = typeof jobRecommendations.$inferSelect;
export type InsertJobRecommendation = typeof jobRecommendations.$inferInsert;

/**
 * Notification preferences for freelancers
 * Controls what job alerts and notifications they receive
 */
export const notificationPreferences = mysqlTable("notification_preferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  
  // === Notification Type Toggles ===
  /** Enable/disable job recommendation notifications */
  jobRecommendations: int("jobRecommendations").default(1),
  /** Enable/disable saved job status alerts (closed/filled) */
  savedJobAlerts: int("savedJobAlerts").default(1),
  /** Enable/disable saved job expiration reminders */
  savedJobExpiring: int("savedJobExpiring").default(1),
  /** Enable/disable application status update notifications */
  applicationUpdates: int("applicationUpdates").default(1),
  /** Enable/disable new message notifications */
  messageNotifications: int("messageNotifications").default(1),
  
  // === Delivery Method Preferences ===
  /** Enable in-app notifications */
  inAppEnabled: int("inAppEnabled").default(1),
  /** Enable email notifications */
  emailEnabled: int("emailEnabled").default(1),
  
  // === Job Recommendation Filters ===
  /** Minimum match score to trigger notification (0-100) */
  minMatchScore: int("minMatchScore").default(60),
  /** Frequency of digest emails: immediate, daily, weekly, never */
  alertFrequency: mysqlEnum("alertFrequency", ["immediate", "daily", "weekly", "never"]).default("immediate"),
  /** Preferred job categories for alerts (JSON array, null = all categories) */
  preferredCategories: json("preferredCategories").$type<string[]>(),
  /** Preferred location types for alerts */
  preferredLocationTypes: json("preferredLocationTypes").$type<string[]>(),
  /** Minimum budget filter for alerts */
  minBudget: decimal("minBudget", { precision: 10, scale: 2 }),
  /** Preferred currency for budget filter */
  budgetCurrency: varchar("budgetCurrency", { length: 3 }).default("HKD"),
  
  // === Quiet Hours (optional) ===
  /** Enable quiet hours to pause notifications */
  quietHoursEnabled: int("quietHoursEnabled").default(0),
  /** Quiet hours start time (HH:MM format) */
  quietHoursStart: varchar("quietHoursStart", { length: 5 }),
  /** Quiet hours end time (HH:MM format) */
  quietHoursEnd: varchar("quietHoursEnd", { length: 5 }),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type NotificationPreference = typeof notificationPreferences.$inferSelect;
export type InsertNotificationPreference = typeof notificationPreferences.$inferInsert;

/**
 * Saved/bookmarked jobs for freelancers
 * Allows freelancers to save jobs they're interested in for later review
 */
export const savedJobs = mysqlTable("saved_jobs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  jobId: int("jobId").notNull(),
  /** Optional note about why they saved this job */
  note: text("note"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SavedJob = typeof savedJobs.$inferSelect;
export type InsertSavedJob = typeof savedJobs.$inferInsert;

/**
 * In-app notifications for users
 * Stores notifications about job status changes, saved job alerts, etc.
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  /** Type of notification */
  type: mysqlEnum("type", [
    "saved_job_closed",
    "saved_job_filled", 
    "saved_job_expiring",
    "job_recommendation",
    "application_status",
    "new_message",
    "system"
  ]).notNull(),
  /** Title of the notification */
  title: varchar("title", { length: 200 }).notNull(),
  /** Message content */
  message: text("message").notNull(),
  /** Related job ID (if applicable) */
  jobId: int("jobId"),
  /** Related application ID (if applicable) */
  applicationId: int("applicationId"),
  /** Whether the notification has been read */
  isRead: int("isRead").default(0),
  /** Link to navigate to when clicked */
  link: varchar("link", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * Tracks which saved jobs have been notified about status changes
 * Prevents duplicate notifications
 */
export const savedJobNotifications = mysqlTable("saved_job_notifications", {
  id: int("id").autoincrement().primaryKey(),
  savedJobId: int("savedJobId").notNull(),
  /** Type of notification sent */
  notificationType: mysqlEnum("notificationType", ["expiring_soon", "closed", "filled"]).notNull(),
  /** When the notification was sent */
  sentAt: timestamp("sentAt").defaultNow().notNull(),
});

export type SavedJobNotification = typeof savedJobNotifications.$inferSelect;
export type InsertSavedJobNotification = typeof savedJobNotifications.$inferInsert;


/**
 * Contact messages from users to administrators
 * Allows users to send queries, feedback, or support requests
 */
export const contactMessages = mysqlTable("contact_messages", {
  id: int("id").autoincrement().primaryKey(),
  /** User ID if logged in (optional for anonymous messages) */
  userId: int("userId"),
  /** Sender's name */
  name: varchar("name", { length: 200 }).notNull(),
  /** Sender's email for reply */
  email: varchar("email", { length: 320 }).notNull(),
  /** Message subject/category */
  subject: varchar("subject", { length: 200 }).notNull(),
  /** Message content */
  message: text("message").notNull(),
  /** Message status: new, read, replied, closed */
  status: mysqlEnum("status", ["new", "read", "replied", "closed"]).default("new").notNull(),
  /** Admin's reply to the message */
  adminReply: text("adminReply"),
  /** Admin who replied */
  repliedBy: int("repliedBy"),
  /** When the message was replied to */
  repliedAt: timestamp("repliedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type ContactMessage = typeof contactMessages.$inferSelect;
export type InsertContactMessage = typeof contactMessages.$inferInsert;
