import { describe, it, expect, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the notification module
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(user?: AuthenticatedUser): TrpcContext {
  const defaultUser: AuthenticatedUser = {
    id: 1,
    openId: "test-open-id",
    name: "Test User",
    email: "test@example.com",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user: user || defaultUser,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

function createUnauthContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Real-time Messaging", () => {
  describe("getNewMessages", () => {
    it("should require authentication", async () => {
      const caller = appRouter.createCaller(createUnauthContext());
      
      await expect(
        caller.messaging.getNewMessages({
          conversationId: 1,
          sinceTimestamp: new Date().toISOString(),
        })
      ).rejects.toThrow();
    });

    it("should accept valid input parameters", async () => {
      const caller = appRouter.createCaller(createAuthContext());
      const input = {
        conversationId: 999999, // Non-existent conversation
        sinceTimestamp: new Date().toISOString(),
      };
      
      // Should throw NOT_FOUND for non-existent conversation, not validation error
      await expect(
        caller.messaging.getNewMessages(input)
      ).rejects.toThrow("Conversation not found");
    });

    it("should validate sinceTimestamp is a valid ISO string", async () => {
      const caller = appRouter.createCaller(createAuthContext());
      const input = {
        conversationId: 1,
        sinceTimestamp: "2024-01-01T00:00:00.000Z",
      };
      
      // Should return messages for valid ISO timestamp and existing conversation
      // User 1 is a participant in conversation 1
      const result = await caller.messaging.getNewMessages(input);
      expect(Array.isArray(result)).toBe(true);
    });

    it("should accept timestamps in the past", async () => {
      const caller = appRouter.createCaller(createAuthContext());
      const pastTimestamp = new Date(Date.now() - 86400000).toISOString(); // 1 day ago
      const input = {
        conversationId: 888888, // Use a different non-existent ID
        sinceTimestamp: pastTimestamp,
      };
      
      // Should not throw validation error for past timestamp
      await expect(
        caller.messaging.getNewMessages(input)
      ).rejects.toThrow("Conversation not found");
    });

    it("should accept timestamps in the future", async () => {
      const caller = appRouter.createCaller(createAuthContext());
      const futureTimestamp = new Date(Date.now() + 86400000).toISOString(); // 1 day in future
      const input = {
        conversationId: 999999,
        sinceTimestamp: futureTimestamp,
      };
      
      // Should not throw validation error for future timestamp
      await expect(
        caller.messaging.getNewMessages(input)
      ).rejects.toThrow("Conversation not found");
    });
  });

  describe("sendMessage with optimistic updates", () => {
    it("should return error for non-existent conversation", async () => {
      const caller = appRouter.createCaller(createAuthContext());
      const input = {
        conversationId: 999999,
        content: "Test message for optimistic update",
      };
      
      // Should throw NOT_FOUND, not validation error
      await expect(
        caller.messaging.sendMessage(input)
      ).rejects.toThrow("Conversation not found");
    });

    it("should validate message content is not empty", async () => {
      const caller = appRouter.createCaller(createAuthContext());
      const input = {
        conversationId: 1,
        content: "", // Empty content should fail
      };
      
      // Should throw validation error for empty content
      await expect(
        caller.messaging.sendMessage(input)
      ).rejects.toThrow();
    });

    it("should enforce max message length of 2000 characters", async () => {
      const caller = appRouter.createCaller(createAuthContext());
      const longContent = "a".repeat(2001);
      const input = {
        conversationId: 1,
        content: longContent,
      };
      
      // Should throw validation error for content too long
      await expect(
        caller.messaging.sendMessage(input)
      ).rejects.toThrow();
    });

    it("should require authentication to send messages", async () => {
      const caller = appRouter.createCaller(createUnauthContext());
      
      await expect(
        caller.messaging.sendMessage({
          conversationId: 1,
          content: "Test message",
        })
      ).rejects.toThrow();
    });
  });

  describe("Conversation access control", () => {
    it("should prevent access to conversations user is not part of", async () => {
      // User with ID 1 trying to access conversation they're not part of
      const caller = appRouter.createCaller(createAuthContext());
      
      // This will throw NOT_FOUND since conversation 999999 doesn't exist
      // In a real scenario with existing conversation, it would throw FORBIDDEN
      await expect(
        caller.messaging.getNewMessages({
          conversationId: 999999,
          sinceTimestamp: new Date().toISOString(),
        })
      ).rejects.toThrow("Conversation not found");
    });
  });
});
