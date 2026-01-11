import { describe, it, expect, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";

// Mock the db module
vi.mock("./db", () => ({
  getAllFreelancers: vi.fn(),
  getFreelancerSkills: vi.fn(),
}));

import * as db from "./db";

// Helper to create public context
function createPublicContext() {
  return {
    user: null,
  };
}

describe("Freelancer Search", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return all freelancers when no search term provided", async () => {
    const mockFreelancers = [
      {
        profile: { id: 1, title: "Web Developer", introduction: "I build websites", location: "Hong Kong" },
        user: { id: 1, name: "John Doe" },
      },
      {
        profile: { id: 2, title: "Designer", introduction: "UI/UX expert", location: "Kowloon" },
        user: { id: 2, name: "Jane Smith" },
      },
    ];

    vi.mocked(db.getAllFreelancers).mockResolvedValue(mockFreelancers as any);
    vi.mocked(db.getFreelancerSkills).mockResolvedValue([]);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.freelancer.list({});

    expect(db.getAllFreelancers).toHaveBeenCalledWith({
      search: undefined,
      availability: undefined,
      skillIds: undefined,
    });
    expect(result).toHaveLength(2);
  });

  it("should pass search term to getAllFreelancers", async () => {
    vi.mocked(db.getAllFreelancers).mockResolvedValue([]);
    vi.mocked(db.getFreelancerSkills).mockResolvedValue([]);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await caller.freelancer.list({ search: "React" });

    expect(db.getAllFreelancers).toHaveBeenCalledWith({
      search: "React",
      availability: undefined,
      skillIds: undefined,
    });
  });

  it("should pass availability filter to getAllFreelancers", async () => {
    vi.mocked(db.getAllFreelancers).mockResolvedValue([]);
    vi.mocked(db.getFreelancerSkills).mockResolvedValue([]);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await caller.freelancer.list({ availability: "available" });

    expect(db.getAllFreelancers).toHaveBeenCalledWith({
      search: undefined,
      availability: "available",
      skillIds: undefined,
    });
  });

  it("should pass skill IDs filter to getAllFreelancers", async () => {
    vi.mocked(db.getAllFreelancers).mockResolvedValue([]);
    vi.mocked(db.getFreelancerSkills).mockResolvedValue([]);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await caller.freelancer.list({ skillIds: [1, 2, 3] });

    expect(db.getAllFreelancers).toHaveBeenCalledWith({
      search: undefined,
      availability: undefined,
      skillIds: [1, 2, 3],
    });
  });

  it("should combine search with other filters", async () => {
    vi.mocked(db.getAllFreelancers).mockResolvedValue([]);
    vi.mocked(db.getFreelancerSkills).mockResolvedValue([]);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await caller.freelancer.list({
      search: "developer",
      availability: "available",
      skillIds: [1, 2],
    });

    expect(db.getAllFreelancers).toHaveBeenCalledWith({
      search: "developer",
      availability: "available",
      skillIds: [1, 2],
    });
  });

  it("should fetch skills for each returned freelancer", async () => {
    const mockFreelancers = [
      {
        profile: { id: 1, title: "Developer" },
        user: { id: 1, name: "John" },
      },
    ];
    const mockSkills = [
      { id: 1, name: "React", proficiencyLevel: "expert" },
      { id: 2, name: "TypeScript", proficiencyLevel: "advanced" },
    ];

    vi.mocked(db.getAllFreelancers).mockResolvedValue(mockFreelancers as any);
    vi.mocked(db.getFreelancerSkills).mockResolvedValue(mockSkills as any);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.freelancer.list({});

    expect(db.getFreelancerSkills).toHaveBeenCalledWith(1);
    expect(result[0].skills).toEqual(mockSkills);
  });
});
