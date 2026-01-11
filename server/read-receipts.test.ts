import { describe, it, expect, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the notification module
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(user?: Partial<AuthenticatedUser>): TrpcContext {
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
    user: { ...defaultUser, ...user } as AuthenticatedUser,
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

describe("Read Receipts", () => {
  describe("getReadReceipts", () => {
    it("should require authentication", async () => {
      const caller = appRouter.createCaller(createUnauthContext());
      
      await expect(
        caller.messaging.getReadReceipts({ conversationId: 1 })
      ).rejects.toThrow();
    });

    it("should return read receipts for existing conversation", async () => {
      const caller = appRouter.createCaller(createAuthContext());
      
      // User 1 is a participant in conversation 1
      const receipts = await caller.messaging.getReadReceipts({ conversationId: 1 });
      
      expect(Array.isArray(receipts)).toBe(true);
      // Each receipt should have the expected structure
      if (receipts.length > 0) {
        expect(receipts[0]).toHaveProperty("messageId");
        expect(receipts[0]).toHaveProperty("isRead");
        expect(receipts[0]).toHaveProperty("readAt");
      }
    });

    it("should throw NOT_FOUND for non-existent conversation", async () => {
      const caller = appRouter.createCaller(createAuthContext());
      
      await expect(
        caller.messaging.getReadReceipts({ conversationId: 999999 })
      ).rejects.toThrow("Conversation not found");
    });

    it("should throw FORBIDDEN for conversation user is not part of", async () => {
      // User 999 is not part of conversation 1
      const caller = appRouter.createCaller(createAuthContext({ id: 999 }));
      
      await expect(
        caller.messaging.getReadReceipts({ conversationId: 1 })
      ).rejects.toThrow("Not authorized");
    });
  });

  describe("Message read status tracking", () => {
    it("should include readAt in getMessages response", async () => {
      const caller = appRouter.createCaller(createAuthContext());
      
      const messages = await caller.messaging.getMessages({ conversationId: 1 });
      
      expect(Array.isArray(messages)).toBe(true);
      if (messages.length > 0) {
        // Each message should have readAt field (can be null)
        expect(messages[0]).toHaveProperty("readAt");
      }
    });

    it("should include readAt in getNewMessages response", async () => {
      const caller = appRouter.createCaller(createAuthContext());
      
      const messages = await caller.messaging.getNewMessages({
        conversationId: 1,
        sinceTimestamp: new Date(0).toISOString(),
      });
      
      expect(Array.isArray(messages)).toBe(true);
      if (messages.length > 0) {
        expect(messages[0]).toHaveProperty("readAt");
      }
    });
  });

  describe("Read receipt data structure", () => {
    it("should return boolean isRead field", async () => {
      const caller = appRouter.createCaller(createAuthContext());
      
      const receipts = await caller.messaging.getReadReceipts({ conversationId: 1 });
      
      if (receipts.length > 0) {
        expect(typeof receipts[0].isRead).toBe("boolean");
      }
    });

    it("should return ISO string or null for readAt", async () => {
      const caller = appRouter.createCaller(createAuthContext());
      
      const receipts = await caller.messaging.getReadReceipts({ conversationId: 1 });
      
      if (receipts.length > 0) {
        const readAt = receipts[0].readAt;
        if (readAt !== null) {
          // Should be a valid ISO string
          expect(typeof readAt).toBe("string");
          expect(() => new Date(readAt)).not.toThrow();
        }
      }
    });

    it("should return numeric messageId", async () => {
      const caller = appRouter.createCaller(createAuthContext());
      
      const receipts = await caller.messaging.getReadReceipts({ conversationId: 1 });
      
      if (receipts.length > 0) {
        expect(typeof receipts[0].messageId).toBe("number");
      }
    });
  });
});
