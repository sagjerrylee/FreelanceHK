import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userType: "client" | "freelancer" | null = "client"): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    userType: userType,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("User Role Switching", () => {
  it("should allow client to access role switch functionality", async () => {
    const ctx = createAuthContext("client");
    const caller = appRouter.createCaller(ctx);
    
    // Test that the user router exists and has the expected structure
    expect(caller.user).toBeDefined();
    expect(caller.user.switchRole).toBeDefined();
  });

  it("should allow freelancer to access role switch functionality", async () => {
    const ctx = createAuthContext("freelancer");
    const caller = appRouter.createCaller(ctx);
    
    // Test that the user router exists and has the expected structure
    expect(caller.user).toBeDefined();
    expect(caller.user.switchRole).toBeDefined();
  });

  it("should have canSwitchToFreelancer query available", async () => {
    const ctx = createAuthContext("client");
    const caller = appRouter.createCaller(ctx);
    
    expect(caller.user.canSwitchToFreelancer).toBeDefined();
  });

  it("should have getProfile query available", async () => {
    const ctx = createAuthContext("client");
    const caller = appRouter.createCaller(ctx);
    
    expect(caller.user.getProfile).toBeDefined();
  });
});
