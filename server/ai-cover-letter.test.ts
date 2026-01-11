import { describe, it, expect, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the LLM module
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn(),
}));

import { invokeLLM } from "./_core/llm";

const mockInvokeLLM = vi.mocked(invokeLLM);

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(authenticated: boolean = true): TrpcContext {
  const defaultUser: AuthenticatedUser = {
    id: 1,
    openId: "test-freelancer",
    email: "freelancer@test.com",
    name: "Test Freelancer",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user: authenticated ? defaultUser : null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
      cookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("AI Cover Letter Generation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("generateCoverLetter", () => {
    it("should generate a cover letter based on job and freelancer details", async () => {
      const mockCoverLetter = `I am excited to apply for this React Developer position. With my extensive experience in frontend development and React ecosystem, I am confident I can deliver exceptional results for your project.

My background includes building scalable web applications using React, TypeScript, and modern frontend tooling. I have successfully delivered similar projects and understand the importance of clean, maintainable code.

I would love to discuss how my skills align with your project requirements. Looking forward to the opportunity to contribute to your team.`;

      mockInvokeLLM.mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: mockCoverLetter,
            },
          },
        ],
      } as any);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.ai.generateCoverLetter({
        jobTitle: "Senior React Developer",
        jobDescription: "We need an experienced React developer to build a web application.",
        jobRequirements: "5+ years of React experience",
        requiredSkills: ["React", "TypeScript", "Node.js"],
        freelancerTitle: "Full Stack Developer",
        freelancerSkills: ["React", "TypeScript", "JavaScript"],
        freelancerExperience: "8 years of web development experience",
        tone: "professional",
        language: "en",
      });

      expect(result.coverLetter).toBe(mockCoverLetter);
      expect(mockInvokeLLM).toHaveBeenCalledTimes(1);
      
      // Verify the prompt includes job details
      const callArgs = mockInvokeLLM.mock.calls[0][0];
      expect(callArgs.messages[1].content).toContain("Senior React Developer");
      expect(callArgs.messages[1].content).toContain("React, TypeScript, Node.js");
    });

    it("should support different tones", async () => {
      mockInvokeLLM.mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: "An enthusiastic cover letter...",
            },
          },
        ],
      } as any);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      await caller.ai.generateCoverLetter({
        jobTitle: "Web Designer",
        jobDescription: "Looking for a creative web designer",
        tone: "enthusiastic",
        language: "en",
      });

      const callArgs = mockInvokeLLM.mock.calls[0][0];
      expect(callArgs.messages[1].content).toContain("genuine excitement and passion");
    });

    it("should support Traditional Chinese language", async () => {
      mockInvokeLLM.mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: "我很高興申請這個職位...",
            },
          },
        ],
      } as any);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      await caller.ai.generateCoverLetter({
        jobTitle: "前端開發工程師",
        jobDescription: "尋找有經驗的前端開發人員",
        language: "zh-TW",
      });

      const callArgs = mockInvokeLLM.mock.calls[0][0];
      expect(callArgs.messages[1].content).toContain("Traditional Chinese");
    });

    it("should require authentication", async () => {
      const ctx = createAuthContext(false);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.ai.generateCoverLetter({
          jobTitle: "Test Job",
          jobDescription: "Test description",
        })
      ).rejects.toThrow();
    });

    it("should handle LLM errors gracefully", async () => {
      mockInvokeLLM.mockRejectedValueOnce(new Error("LLM service unavailable"));

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.ai.generateCoverLetter({
          jobTitle: "Test Job",
          jobDescription: "Test description",
        })
      ).rejects.toThrow("Failed to generate cover letter");
    });
  });

  describe("improveCoverLetter", () => {
    it("should improve an existing cover letter", async () => {
      const improvedLetter = "An improved, more concise version of the cover letter...";

      mockInvokeLLM.mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: improvedLetter,
            },
          },
        ],
      } as any);

      const ctx = createAuthContext(true);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.ai.improveCoverLetter({
        currentCoverLetter: "My original cover letter that needs improvement...",
        jobTitle: "Software Engineer",
        improvementFocus: "conciseness",
        language: "en",
      });

      expect(result.coverLetter).toBe(improvedLetter);
      expect(mockInvokeLLM).toHaveBeenCalledTimes(1);
    });

    it("should apply the specified improvement focus", async () => {
      mockInvokeLLM.mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: "Improved letter with better impact...",
            },
          },
        ],
      } as any);

      const ctx = createAuthContext(true);
      const caller = appRouter.createCaller(ctx);

      await caller.ai.improveCoverLetter({
        currentCoverLetter: "Original letter...",
        jobTitle: "Designer",
        improvementFocus: "impact",
        language: "en",
      });

      const callArgs = mockInvokeLLM.mock.calls[0][0];
      expect(callArgs.messages[1].content).toContain("making the opening stronger");
    });

    it("should include job description context when provided", async () => {
      mockInvokeLLM.mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: "Improved letter...",
            },
          },
        ],
      } as any);

      const ctx = createAuthContext(true);
      const caller = appRouter.createCaller(ctx);

      await caller.ai.improveCoverLetter({
        currentCoverLetter: "Original letter...",
        jobTitle: "Developer",
        jobDescription: "Building a mobile app",
        improvementFocus: "relevance",
        language: "en",
      });

      const callArgs = mockInvokeLLM.mock.calls[0][0];
      expect(callArgs.messages[1].content).toContain("Building a mobile app");
    });

    it("should require authentication", async () => {
      const ctx = createAuthContext(false);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.ai.improveCoverLetter({
          currentCoverLetter: "Test letter",
          jobTitle: "Test Job",
        })
      ).rejects.toThrow();
    });

    it("should handle LLM errors gracefully", async () => {
      mockInvokeLLM.mockRejectedValueOnce(new Error("LLM service unavailable"));

      const ctx = createAuthContext(true);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.ai.improveCoverLetter({
          currentCoverLetter: "Test letter",
          jobTitle: "Test Job",
        })
      ).rejects.toThrow("Failed to improve cover letter");
    });
  });
});
