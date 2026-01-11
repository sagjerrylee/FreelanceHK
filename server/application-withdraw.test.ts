import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(user: AuthenticatedUser): TrpcContext {
  return {
    user,
    req: {} as any,
    res: {} as any,
  };
}

describe("Application Withdrawal", () => {
  describe("application.withdraw", () => {
    it("should require authentication", async () => {
      const caller = appRouter.createCaller({
        user: null,
        req: {} as any,
        res: {} as any,
      });

      await expect(
        caller.application.withdraw({ applicationId: 1 })
      ).rejects.toThrow();
    });

    it("should require a freelancer profile", async () => {
      // User without freelancer profile
      const user: AuthenticatedUser = {
        id: 9999,
        openId: "no-profile-user",
        email: "noprofile@test.com",
        name: "No Profile User",
        role: "user",
        createdAt: new Date(),
      };

      const caller = appRouter.createCaller(createAuthContext(user));

      await expect(
        caller.application.withdraw({ applicationId: 1 })
      ).rejects.toThrow("You must be a freelancer to withdraw an application");
    });

    it("should return error for non-existent application", async () => {
      // User with freelancer profile (user ID 1 has a profile in seed data)
      const user: AuthenticatedUser = {
        id: 1,
        openId: "test-user",
        email: "test@test.com",
        name: "Test User",
        role: "user",
        createdAt: new Date(),
      };

      const caller = appRouter.createCaller(createAuthContext(user));

      await expect(
        caller.application.withdraw({ applicationId: 999999 })
      ).rejects.toThrow("Application not found");
    });
  });
});
