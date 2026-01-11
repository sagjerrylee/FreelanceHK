import { describe, it, expect, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the notification module
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createTestContext(user: AuthenticatedUser | null = null): TrpcContext {
  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
      cookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
  return ctx;
}

function createAuthenticatedContext(overrides: Partial<AuthenticatedUser> = {}): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-open-id",
    name: "Test User",
    email: "test@example.com",
    loginMethod: "manus",
    role: "user",
    userType: "freelancer",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    ...overrides,
  };
  return createTestContext(user);
}

describe("Notifications Router", () => {
  describe("notifications.list", () => {
    it("should require authentication", async () => {
      const ctx = createTestContext(null);
      const caller = appRouter.createCaller(ctx);
      await expect(caller.notifications.list()).rejects.toThrow();
    });

    it("should return notifications for authenticated user", async () => {
      const ctx = createAuthenticatedContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.notifications.list({ limit: 10, includeRead: true });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should accept optional parameters", async () => {
      const ctx = createAuthenticatedContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.notifications.list({ limit: 50, includeRead: false });
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("notifications.unreadCount", () => {
    it("should require authentication", async () => {
      const ctx = createTestContext(null);
      const caller = appRouter.createCaller(ctx);
      await expect(caller.notifications.unreadCount()).rejects.toThrow();
    });

    it("should return a number for authenticated user", async () => {
      const ctx = createAuthenticatedContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.notifications.unreadCount();
      expect(typeof result).toBe("number");
      expect(result).toBeGreaterThanOrEqual(0);
    });
  });

  describe("notifications.markAsRead", () => {
    it("should require authentication", async () => {
      const ctx = createTestContext(null);
      const caller = appRouter.createCaller(ctx);
      await expect(
        caller.notifications.markAsRead({ notificationId: 1 })
      ).rejects.toThrow();
    });

    it("should accept notification ID parameter", async () => {
      const ctx = createAuthenticatedContext();
      const caller = appRouter.createCaller(ctx);
      // This should not throw - it just won't find the notification
      const result = await caller.notifications.markAsRead({ notificationId: 999999 });
      expect(result).toEqual({ success: true });
    });
  });

  describe("notifications.markAllAsRead", () => {
    it("should require authentication", async () => {
      const ctx = createTestContext(null);
      const caller = appRouter.createCaller(ctx);
      await expect(caller.notifications.markAllAsRead()).rejects.toThrow();
    });

    it("should return success for authenticated user", async () => {
      const ctx = createAuthenticatedContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.notifications.markAllAsRead();
      expect(result).toEqual({ success: true });
    });
  });

  describe("notifications.delete", () => {
    it("should require authentication", async () => {
      const ctx = createTestContext(null);
      const caller = appRouter.createCaller(ctx);
      await expect(
        caller.notifications.delete({ notificationId: 1 })
      ).rejects.toThrow();
    });

    it("should accept notification ID parameter", async () => {
      const ctx = createAuthenticatedContext();
      const caller = appRouter.createCaller(ctx);
      // This should not throw - it just won't find the notification
      const result = await caller.notifications.delete({ notificationId: 999999 });
      expect(result).toEqual({ success: true });
    });
  });

  describe("notifications.processSavedJobAlerts", () => {
    it("should require authentication", async () => {
      const ctx = createTestContext(null);
      const caller = appRouter.createCaller(ctx);
      await expect(caller.notifications.processSavedJobAlerts()).rejects.toThrow();
    });

    it("should return processed counts for authenticated user", async () => {
      const ctx = createAuthenticatedContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.notifications.processSavedJobAlerts();
      expect(result).toHaveProperty("success", true);
      expect(result).toHaveProperty("processed");
      expect(result.processed).toHaveProperty("closed");
      expect(result.processed).toHaveProperty("expiring");
      expect(typeof result.processed.closed).toBe("number");
      expect(typeof result.processed.expiring).toBe("number");
    });
  });
});

describe("Job Deadline Feature", () => {
  describe("job.create with deadline", () => {
    it("should accept deadline parameter", async () => {
      const ctx = createAuthenticatedContext({ userType: "client" });
      const caller = appRouter.createCaller(ctx);
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 30);
      
      const result = await caller.job.create({
        title: "Test Job with Deadline",
        description: "This is a test job with a deadline",
        category: "technology-it",
        deadline: futureDate.toISOString(),
      });
      
      expect(result).toHaveProperty("jobId");
      expect(typeof result.jobId).toBe("number");
    });

    it("should work without deadline parameter", async () => {
      const ctx = createAuthenticatedContext({ userType: "client" });
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.job.create({
        title: "Test Job without Deadline",
        description: "This is a test job without a deadline",
        category: "technology-it",
      });
      
      expect(result).toHaveProperty("jobId");
      expect(typeof result.jobId).toBe("number");
    });
  });
});
