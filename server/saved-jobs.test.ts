import { describe, it, expect, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import * as db from "./db";

// Mock database functions
vi.mock("./db", async () => {
  const actual = await vi.importActual("./db");
  return {
    ...actual,
    saveJob: vi.fn(),
    unsaveJob: vi.fn(),
    getSavedJobs: vi.fn(),
    getSavedJobIds: vi.fn(),
    isJobSaved: vi.fn(),
  };
});

const mockUser = {
  id: 1,
  openId: "test-open-id",
  name: "Test User",
  email: "test@example.com",
  loginMethod: "email",
  role: "user" as const,
  userType: "freelancer" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

const createAuthContext = (user = mockUser) => ({
  user,
  req: {} as any,
  res: {
    clearCookie: vi.fn(),
  } as any,
});

const createPublicContext = () => ({
  user: null,
  req: {} as any,
  res: {
    clearCookie: vi.fn(),
  } as any,
});

describe("Saved Jobs Router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("savedJobs.list", () => {
    it("should return saved jobs for authenticated user", async () => {
      const mockSavedJobs = [
        {
          savedJob: { id: 1, userId: 1, jobId: 101, note: null, createdAt: new Date() },
          job: { id: 101, title: "Test Job", status: "open" },
          client: { id: 2, name: "Test Client" },
        },
      ];
      vi.mocked(db.getSavedJobs).mockResolvedValue(mockSavedJobs as any);

      const caller = appRouter.createCaller(createAuthContext());
      const result = await caller.savedJobs.list();

      expect(db.getSavedJobs).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockSavedJobs);
    });

    it("should throw error for unauthenticated user", async () => {
      const caller = appRouter.createCaller(createPublicContext());
      
      await expect(caller.savedJobs.list()).rejects.toThrow();
    });
  });

  describe("savedJobs.savedIds", () => {
    it("should return array of saved job IDs", async () => {
      vi.mocked(db.getSavedJobIds).mockResolvedValue([101, 102, 103]);

      const caller = appRouter.createCaller(createAuthContext());
      const result = await caller.savedJobs.savedIds();

      expect(db.getSavedJobIds).toHaveBeenCalledWith(1);
      expect(result).toEqual([101, 102, 103]);
    });

    it("should return empty array when no saved jobs", async () => {
      vi.mocked(db.getSavedJobIds).mockResolvedValue([]);

      const caller = appRouter.createCaller(createAuthContext());
      const result = await caller.savedJobs.savedIds();

      expect(result).toEqual([]);
    });
  });

  describe("savedJobs.isSaved", () => {
    it("should return true when job is saved", async () => {
      vi.mocked(db.isJobSaved).mockResolvedValue(true);

      const caller = appRouter.createCaller(createAuthContext());
      const result = await caller.savedJobs.isSaved({ jobId: 101 });

      expect(db.isJobSaved).toHaveBeenCalledWith(1, 101);
      expect(result).toBe(true);
    });

    it("should return false when job is not saved", async () => {
      vi.mocked(db.isJobSaved).mockResolvedValue(false);

      const caller = appRouter.createCaller(createAuthContext());
      const result = await caller.savedJobs.isSaved({ jobId: 999 });

      expect(result).toBe(false);
    });
  });

  describe("savedJobs.save", () => {
    it("should save a job successfully", async () => {
      const mockSavedJob = { id: 1, userId: 1, jobId: 101, note: null, createdAt: new Date() };
      vi.mocked(db.saveJob).mockResolvedValue(mockSavedJob as any);

      const caller = appRouter.createCaller(createAuthContext());
      const result = await caller.savedJobs.save({ jobId: 101 });

      expect(db.saveJob).toHaveBeenCalledWith(1, 101, undefined);
      expect(result).toEqual({ success: true, savedJob: mockSavedJob });
    });

    it("should save a job with a note", async () => {
      const mockSavedJob = { id: 1, userId: 1, jobId: 101, note: "Interesting job", createdAt: new Date() };
      vi.mocked(db.saveJob).mockResolvedValue(mockSavedJob as any);

      const caller = appRouter.createCaller(createAuthContext());
      const result = await caller.savedJobs.save({ jobId: 101, note: "Interesting job" });

      expect(db.saveJob).toHaveBeenCalledWith(1, 101, "Interesting job");
      expect(result.savedJob.note).toBe("Interesting job");
    });

    it("should throw error for unauthenticated user", async () => {
      const caller = appRouter.createCaller(createPublicContext());
      
      await expect(caller.savedJobs.save({ jobId: 101 })).rejects.toThrow();
    });
  });

  describe("savedJobs.unsave", () => {
    it("should unsave a job successfully", async () => {
      vi.mocked(db.unsaveJob).mockResolvedValue(undefined);

      const caller = appRouter.createCaller(createAuthContext());
      const result = await caller.savedJobs.unsave({ jobId: 101 });

      expect(db.unsaveJob).toHaveBeenCalledWith(1, 101);
      expect(result).toEqual({ success: true });
    });

    it("should throw error for unauthenticated user", async () => {
      const caller = appRouter.createCaller(createPublicContext());
      
      await expect(caller.savedJobs.unsave({ jobId: 101 })).rejects.toThrow();
    });
  });

  describe("savedJobs.updateNote", () => {
    it("should update note on a saved job", async () => {
      const mockSavedJob = { id: 1, userId: 1, jobId: 101, note: "Updated note", createdAt: new Date() };
      vi.mocked(db.saveJob).mockResolvedValue(mockSavedJob as any);

      const caller = appRouter.createCaller(createAuthContext());
      const result = await caller.savedJobs.updateNote({ jobId: 101, note: "Updated note" });

      expect(db.saveJob).toHaveBeenCalledWith(1, 101, "Updated note");
      expect(result.savedJob.note).toBe("Updated note");
    });

    it("should clear note when set to null", async () => {
      const mockSavedJob = { id: 1, userId: 1, jobId: 101, note: null, createdAt: new Date() };
      vi.mocked(db.saveJob).mockResolvedValue(mockSavedJob as any);

      const caller = appRouter.createCaller(createAuthContext());
      const result = await caller.savedJobs.updateNote({ jobId: 101, note: null });

      expect(db.saveJob).toHaveBeenCalledWith(1, 101, undefined);
      expect(result.savedJob.note).toBeNull();
    });
  });
});
