import { describe, it, expect, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import * as db from "./db";

// Mock the database module
vi.mock("./db", () => ({
  getNotificationPreferences: vi.fn(),
  upsertNotificationPreferences: vi.fn(),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(user?: Partial<AuthenticatedUser>): TrpcContext {
  const defaultUser: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    ...user,
  };

  return {
    user: defaultUser,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("Notification Preferences API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("notificationPreferences.get", () => {
    it("should return default preferences when none exist", async () => {
      vi.mocked(db.getNotificationPreferences).mockResolvedValue(null);

      const ctx = createAuthContext();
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
      expect(db.getNotificationPreferences).toHaveBeenCalledWith(1);
    });

    it("should return existing preferences", async () => {
      const existingPrefs = {
        id: 1,
        userId: 1,
        jobRecommendations: 0,
        savedJobAlerts: 1,
        savedJobExpiring: 0,
        applicationUpdates: 1,
        messageNotifications: 1,
        inAppEnabled: 1,
        emailEnabled: 0,
        minMatchScore: 75,
        alertFrequency: "daily" as const,
        preferredCategories: ["tech", "design"],
        preferredLocationTypes: ["remote"],
        minBudget: "5000",
        budgetCurrency: "USD",
        quietHoursEnabled: 1,
        quietHoursStart: "22:00",
        quietHoursEnd: "08:00",
        createdAt: new Date(),
      };
      vi.mocked(db.getNotificationPreferences).mockResolvedValue(existingPrefs);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.notificationPreferences.get();

      expect(result).toEqual(existingPrefs);
    });
  });

  describe("notificationPreferences.update", () => {
    it("should update notification type toggles", async () => {
      const updatedPrefs = {
        id: 1,
        userId: 1,
        jobRecommendations: 0,
        savedJobAlerts: 0,
        savedJobExpiring: 1,
        applicationUpdates: 1,
        messageNotifications: 0,
        inAppEnabled: 1,
        emailEnabled: 1,
        minMatchScore: 60,
        alertFrequency: "immediate" as const,
        preferredCategories: null,
        preferredLocationTypes: null,
        minBudget: null,
        budgetCurrency: "HKD",
        quietHoursEnabled: 0,
        quietHoursStart: null,
        quietHoursEnd: null,
        createdAt: new Date(),
      };
      vi.mocked(db.upsertNotificationPreferences).mockResolvedValue(updatedPrefs);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.notificationPreferences.update({
        jobRecommendations: 0,
        savedJobAlerts: 0,
        messageNotifications: 0,
      });

      expect(result).toEqual(updatedPrefs);
      expect(db.upsertNotificationPreferences).toHaveBeenCalledWith(1, {
        jobRecommendations: 0,
        savedJobAlerts: 0,
        messageNotifications: 0,
      });
    });

    it("should update quiet hours settings", async () => {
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
        minMatchScore: 60,
        alertFrequency: "immediate" as const,
        preferredCategories: null,
        preferredLocationTypes: null,
        minBudget: null,
        budgetCurrency: "HKD",
        quietHoursEnabled: 1,
        quietHoursStart: "23:00",
        quietHoursEnd: "07:00",
        createdAt: new Date(),
      };
      vi.mocked(db.upsertNotificationPreferences).mockResolvedValue(updatedPrefs);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.notificationPreferences.update({
        quietHoursEnabled: 1,
        quietHoursStart: "23:00",
        quietHoursEnd: "07:00",
      });

      expect(result).toEqual(updatedPrefs);
    });
  });

  describe("notificationPreferences.toggleNotificationType", () => {
    it("should toggle job recommendations off", async () => {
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
        minMatchScore: 60,
        alertFrequency: "immediate" as const,
        preferredCategories: null,
        preferredLocationTypes: null,
        minBudget: null,
        budgetCurrency: "HKD",
        quietHoursEnabled: 0,
        quietHoursStart: null,
        quietHoursEnd: null,
        createdAt: new Date(),
      };
      vi.mocked(db.upsertNotificationPreferences).mockResolvedValue(updatedPrefs);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.notificationPreferences.toggleNotificationType({
        type: "jobRecommendations",
        enabled: false,
      });

      expect(result).toEqual(updatedPrefs);
      expect(db.upsertNotificationPreferences).toHaveBeenCalledWith(1, { jobRecommendations: 0 });
    });

    it("should toggle application updates on", async () => {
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
        minMatchScore: 60,
        alertFrequency: "immediate" as const,
        preferredCategories: null,
        preferredLocationTypes: null,
        minBudget: null,
        budgetCurrency: "HKD",
        quietHoursEnabled: 0,
        quietHoursStart: null,
        quietHoursEnd: null,
        createdAt: new Date(),
      };
      vi.mocked(db.upsertNotificationPreferences).mockResolvedValue(updatedPrefs);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.notificationPreferences.toggleNotificationType({
        type: "applicationUpdates",
        enabled: true,
      });

      expect(result).toEqual(updatedPrefs);
      expect(db.upsertNotificationPreferences).toHaveBeenCalledWith(1, { applicationUpdates: 1 });
    });
  });

  describe("notificationPreferences.toggleDeliveryMethod", () => {
    it("should toggle email notifications off", async () => {
      const updatedPrefs = {
        id: 1,
        userId: 1,
        jobRecommendations: 1,
        savedJobAlerts: 1,
        savedJobExpiring: 1,
        applicationUpdates: 1,
        messageNotifications: 1,
        inAppEnabled: 1,
        emailEnabled: 0,
        minMatchScore: 60,
        alertFrequency: "immediate" as const,
        preferredCategories: null,
        preferredLocationTypes: null,
        minBudget: null,
        budgetCurrency: "HKD",
        quietHoursEnabled: 0,
        quietHoursStart: null,
        quietHoursEnd: null,
        createdAt: new Date(),
      };
      vi.mocked(db.upsertNotificationPreferences).mockResolvedValue(updatedPrefs);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.notificationPreferences.toggleDeliveryMethod({
        method: "emailEnabled",
        enabled: false,
      });

      expect(result).toEqual(updatedPrefs);
      expect(db.upsertNotificationPreferences).toHaveBeenCalledWith(1, { emailEnabled: 0 });
    });
  });

  describe("notificationPreferences.updateQuietHours", () => {
    it("should enable quiet hours with times", async () => {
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
        minMatchScore: 60,
        alertFrequency: "immediate" as const,
        preferredCategories: null,
        preferredLocationTypes: null,
        minBudget: null,
        budgetCurrency: "HKD",
        quietHoursEnabled: 1,
        quietHoursStart: "22:00",
        quietHoursEnd: "08:00",
        createdAt: new Date(),
      };
      vi.mocked(db.upsertNotificationPreferences).mockResolvedValue(updatedPrefs);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.notificationPreferences.updateQuietHours({
        enabled: true,
        startTime: "22:00",
        endTime: "08:00",
      });

      expect(result).toEqual(updatedPrefs);
      expect(db.upsertNotificationPreferences).toHaveBeenCalledWith(1, {
        quietHoursEnabled: 1,
        quietHoursStart: "22:00",
        quietHoursEnd: "08:00",
      });
    });

    it("should disable quiet hours", async () => {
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
        minMatchScore: 60,
        alertFrequency: "immediate" as const,
        preferredCategories: null,
        preferredLocationTypes: null,
        minBudget: null,
        budgetCurrency: "HKD",
        quietHoursEnabled: 0,
        quietHoursStart: null,
        quietHoursEnd: null,
        createdAt: new Date(),
      };
      vi.mocked(db.upsertNotificationPreferences).mockResolvedValue(updatedPrefs);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.notificationPreferences.updateQuietHours({
        enabled: false,
      });

      expect(result).toEqual(updatedPrefs);
      expect(db.upsertNotificationPreferences).toHaveBeenCalledWith(1, {
        quietHoursEnabled: 0,
        quietHoursStart: null,
        quietHoursEnd: null,
      });
    });
  });
});
