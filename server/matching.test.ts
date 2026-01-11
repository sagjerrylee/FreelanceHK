import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userType: "client" | "freelancer" | null = null): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user-123",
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
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("Skills Router", () => {
  it("should list all skills", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const skills = await caller.skills.list();
    expect(Array.isArray(skills)).toBe(true);
  });

  it("should create a new skill when authenticated", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const skillName = `test-skill-${Date.now()}`;
    const skill = await caller.skills.create({ name: skillName, category: "testing" });

    expect(skill).toBeDefined();
    expect(skill.name).toBe(skillName.toLowerCase());
  });
});

describe("Job Router", () => {
  it("should list open jobs publicly", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.job.list({ status: "open" });
    // The response is now paginated with { jobs, total, page, totalPages }
    expect(result).toHaveProperty("jobs");
    expect(result).toHaveProperty("total");
    expect(result).toHaveProperty("page");
    expect(result).toHaveProperty("totalPages");
    expect(Array.isArray(result.jobs)).toBe(true);
  });
});

describe("Freelancer Router", () => {
  it("should list freelancers publicly", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const freelancers = await caller.freelancer.list();
    expect(Array.isArray(freelancers)).toBe(true);
  });
});

describe("Auth Router", () => {
  it("should return null for unauthenticated user", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const user = await caller.auth.me();
    expect(user).toBeNull();
  });

  it("should return user for authenticated request", async () => {
    const ctx = createAuthContext("client");
    const caller = appRouter.createCaller(ctx);

    const user = await caller.auth.me();
    expect(user).toBeDefined();
    expect(user?.email).toBe("test@example.com");
  });

  it("should logout successfully", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
  });
});
