import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { appRouter } from "./routers";

// Mock the database module
vi.mock("./db", () => ({
  getFreelancerProfileByUserId: vi.fn(),
  getFreelancerRecommendations: vi.fn(),
  markRecommendationViewed: vi.fn(),
  markRecommendationClicked: vi.fn(),
  getJobById: vi.fn(),
  getFreelancersForJobMatching: vi.fn(),
  createJobRecommendation: vi.fn(),
  getNotificationPreferences: vi.fn(),
  upsertNotificationPreferences: vi.fn(),
}));

// Mock the notification module
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

import * as db from "./db";

// Helper to create authenticated context
function createAuthContext(isAuthenticated = false, userType: "client" | "freelancer" = "freelancer") {
  return {
    user: isAuthenticated
      ? {
          id: 1,
          openId: "test-open-id",
          name: "Test User",
          email: "test@example.com",
          userType,
          role: "user" as const,
          loginMethod: "oauth",
          createdAt: new Date(),
          updatedAt: new Date(),
          lastSignedIn: new Date(),
        }
      : null,
    req: {} as any,
    res: {} as any,
  };
}

describe("Job Recommendations Router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("recommendations.list", () => {
    it("should return empty array for non-freelancer users", async () => {
      const ctx = createAuthContext(true, "client");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.recommendations.list();

      expect(result).toEqual([]);
    });

    it("should return empty array if freelancer has no profile", async () => {
      vi.mocked(db.getFreelancerProfileByUserId).mockResolvedValue(undefined);

      const ctx = createAuthContext(true, "freelancer");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.recommendations.list();

      expect(result).toEqual([]);
      expect(db.getFreelancerProfileByUserId).toHaveBeenCalledWith(1);
    });

    it("should return recommendations for freelancer with profile", async () => {
      const mockProfile = {
        id: 10,
        userId: 1,
        title: "Developer",
        introduction: "Test intro",
        experience: "5 years",
        hourlyRate: "50.00",
        location: "Hong Kong",
        availability: "available" as const,
        portfolioUrl: null,
        profilePicture: null,
        preferredJobCategories: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockRecommendations = [
        {
          recommendation: {
            id: 1,
            freelancerId: 10,
            jobId: 100,
            matchScore: 85,
            matchReasons: ["Skill match", "Category match"],
            emailSent: 0,
            isViewed: 0,
            isClicked: 0,
            isApplied: 0,
            createdAt: new Date(),
          },
          job: {
            id: 100,
            clientId: 2,
            title: "React Developer",
            description: "Build a web app",
            category: "Technology & IT",
            subCategory: null,
            requirements: null,
            budgetMin: "5000.00",
            budgetMax: "10000.00",
            budgetType: "fixed" as const,
            currency: "HKD",
            location: "Hong Kong",
            locationType: "remote" as const,
            timeframeStart: null,
            timeframeEnd: null,
            duration: null,
            status: "open" as const,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          client: {
            id: 2,
            openId: "client-open-id",
            name: "Test Client",
            email: "client@example.com",
            userType: "client" as const,
            role: "user" as const,
            loginMethod: "oauth",
            createdAt: new Date(),
            updatedAt: new Date(),
            lastSignedIn: new Date(),
          },
        },
      ];

      vi.mocked(db.getFreelancerProfileByUserId).mockResolvedValue(mockProfile);
      vi.mocked(db.getFreelancerRecommendations).mockResolvedValue(mockRecommendations);

      const ctx = createAuthContext(true, "freelancer");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.recommendations.list();

      expect(result).toEqual(mockRecommendations);
      expect(db.getFreelancerProfileByUserId).toHaveBeenCalledWith(1);
      expect(db.getFreelancerRecommendations).toHaveBeenCalledWith(10);
    });
  });

  describe("recommendations.markViewed", () => {
    it("should mark recommendation as viewed", async () => {
      vi.mocked(db.markRecommendationViewed).mockResolvedValue(undefined);

      const ctx = createAuthContext(true, "freelancer");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.recommendations.markViewed({ recommendationId: 1 });

      expect(result).toEqual({ success: true });
      expect(db.markRecommendationViewed).toHaveBeenCalledWith(1);
    });
  });

  describe("recommendations.markClicked", () => {
    it("should mark recommendation as clicked", async () => {
      vi.mocked(db.markRecommendationClicked).mockResolvedValue(undefined);

      const ctx = createAuthContext(true, "freelancer");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.recommendations.markClicked({ recommendationId: 1 });

      expect(result).toEqual({ success: true });
      expect(db.markRecommendationClicked).toHaveBeenCalledWith(1);
    });
  });

  describe("recommendations.generateForJob", () => {
    it("should throw error if job not found", async () => {
      vi.mocked(db.getJobById).mockResolvedValue(undefined);

      const ctx = createAuthContext(true, "client");
      const caller = appRouter.createCaller(ctx);

      await expect(caller.recommendations.generateForJob({ jobId: 999 })).rejects.toThrow(
        "Job not found"
      );
    });

    it("should throw error if user is not job owner", async () => {
      vi.mocked(db.getJobById).mockResolvedValue({
        id: 100,
        clientId: 999, // Different user
        title: "Test Job",
        description: "Test",
        category: "Technology & IT",
        subCategory: null,
        requirements: null,
        budgetMin: "5000.00",
        budgetMax: "10000.00",
        budgetType: "fixed" as const,
        currency: "HKD",
        location: "Hong Kong",
        locationType: "remote" as const,
        timeframeStart: null,
        timeframeEnd: null,
        duration: null,
        status: "open" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const ctx = createAuthContext(true, "client");
      const caller = appRouter.createCaller(ctx);

      await expect(caller.recommendations.generateForJob({ jobId: 100 })).rejects.toThrow(
        "Not authorized"
      );
    });

    it("should generate recommendations for matching freelancers", async () => {
      const mockJob = {
        id: 100,
        clientId: 1,
        title: "React Developer",
        description: "Build a web app",
        category: "Technology & IT",
        subCategory: null,
        requirements: null,
        budgetMin: "5000.00",
        budgetMax: "10000.00",
        budgetType: "fixed" as const,
        currency: "HKD",
        location: "Hong Kong",
        locationType: "remote" as const,
        timeframeStart: null,
        timeframeEnd: null,
        duration: null,
        status: "open" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockMatchedFreelancers = [
        {
          user: { id: 2, name: "Freelancer 1" },
          profile: { id: 10 },
          prefs: { alertFrequency: "immediate" },
          matchScore: 85,
          matchReasons: ["Skill match"],
        },
        {
          user: { id: 3, name: "Freelancer 2" },
          profile: { id: 11 },
          prefs: { alertFrequency: "daily" },
          matchScore: 70,
          matchReasons: ["Category match"],
        },
      ];

      vi.mocked(db.getJobById).mockResolvedValue(mockJob);
      vi.mocked(db.getFreelancersForJobMatching).mockResolvedValue(mockMatchedFreelancers as any);
      vi.mocked(db.createJobRecommendation).mockResolvedValue({
        id: 1,
        freelancerId: 10,
        jobId: 100,
        matchScore: 85,
        matchReasons: ["Skill match"],
        emailSent: 0,
        isViewed: 0,
        isClicked: 0,
        isApplied: 0,
        createdAt: new Date(),
      });

      const ctx = createAuthContext(true, "client");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.recommendations.generateForJob({ jobId: 100 });

      expect(result.success).toBe(true);
      expect(result.recommendationsCreated).toBe(2);
      expect(result.notificationsSent).toBe(1); // Only immediate alerts
      expect(db.createJobRecommendation).toHaveBeenCalledTimes(2);
    });
  });
});

describe("Notification Preferences Router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("notificationPreferences.get", () => {
    it("should return default preferences if none set", async () => {
      vi.mocked(db.getNotificationPreferences).mockResolvedValue(null);

      const ctx = createAuthContext(true, "freelancer");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.notificationPreferences.get();

      expect(result).toEqual({
        userId: 1,
        jobRecommendations: 1,
        savedJobAlerts: 1,
        savedJobExpiring: 1,
        applicationUpdates: 1,
        messageNotifications: 1,
        inAppEnabled: 1,
        emailEnabled: 1,
        minMatchScore: 60,
        alertFrequency: "immediate",
        preferredCategories: null,
        preferredLocationTypes: null,
        minBudget: null,
        budgetCurrency: "HKD",
        quietHoursEnabled: 0,
        quietHoursStart: null,
        quietHoursEnd: null,
      });
    });

    it("should return existing preferences", async () => {
      const mockPrefs = {
        id: 1,
        userId: 1,
        jobRecommendations: 1,
        savedJobAlerts: 1,
        savedJobExpiring: 1,
        applicationUpdates: 1,
        messageNotifications: 1,
        inAppEnabled: 1,
        emailEnabled: 1,
        minMatchScore: 70,
        alertFrequency: "daily" as const,
        preferredCategories: ["tech-it"],
        preferredLocationTypes: ["remote"],
        minBudget: "5000.00",
        budgetCurrency: "HKD",
        quietHoursEnabled: 0,
        quietHoursStart: null,
        quietHoursEnd: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getNotificationPreferences).mockResolvedValue(mockPrefs);

      const ctx = createAuthContext(true, "freelancer");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.notificationPreferences.get();

      expect(result).toEqual(mockPrefs);
    });
  });

  describe("notificationPreferences.update", () => {
    it("should update notification preferences", async () => {
      const updatedPrefs = {
        id: 1,
        userId: 1,
        jobRecommendations: 0,
        savedJobAlerts: 1,
        savedJobExpiring: 1,
        applicationUpdates: 1,
        messageNotifications: 1,
        inAppEnabled: 1,
        emailEnabled: 1,
        minMatchScore: 80,
        alertFrequency: "weekly" as const,
        preferredCategories: ["tech-it", "design"],
        preferredLocationTypes: ["remote", "hybrid"],
        minBudget: "10000.00",
        budgetCurrency: "USD",
        quietHoursEnabled: 0,
        quietHoursStart: null,
        quietHoursEnd: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.upsertNotificationPreferences).mockResolvedValue(updatedPrefs);

      const ctx = createAuthContext(true, "freelancer");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.notificationPreferences.update({
        jobRecommendations: 0,
        minMatchScore: 80,
        alertFrequency: "weekly",
        preferredCategories: ["tech-it", "design"],
        preferredLocationTypes: ["remote", "hybrid"],
        minBudget: "10000.00",
        budgetCurrency: "USD",
      });

      expect(result).toEqual(updatedPrefs);
      expect(db.upsertNotificationPreferences).toHaveBeenCalledWith(1, {
        jobRecommendations: 0,
        minMatchScore: 80,
        alertFrequency: "weekly",
        preferredCategories: ["tech-it", "design"],
        preferredLocationTypes: ["remote", "hybrid"],
        minBudget: "10000.00",
        budgetCurrency: "USD",
      });
    });

    it("should allow partial updates", async () => {
      const updatedPrefs = {
        id: 1,
        userId: 1,
        jobRecommendations: 1,
        savedJobAlerts: 1,
        savedJobExpiring: 1,
        applicationUpdates: 1,
        messageNotifications: 1,
        inAppEnabled: 1,
        emailEnabled: 1,
        minMatchScore: 90,
        alertFrequency: "immediate" as const,
        preferredCategories: null,
        preferredLocationTypes: null,
        minBudget: null,
        budgetCurrency: "HKD",
        quietHoursEnabled: 0,
        quietHoursStart: null,
        quietHoursEnd: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.upsertNotificationPreferences).mockResolvedValue(updatedPrefs);

      const ctx = createAuthContext(true, "freelancer");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.notificationPreferences.update({
        minMatchScore: 90,
      });

      expect(result).toEqual(updatedPrefs);
      expect(db.upsertNotificationPreferences).toHaveBeenCalledWith(1, {
        minMatchScore: 90,
      });
    });
  });
});
