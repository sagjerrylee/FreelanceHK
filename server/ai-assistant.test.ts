import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the LLM module
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn(),
}));

import { invokeLLM } from "./_core/llm";

const mockInvokeLLM = vi.mocked(invokeLLM);

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

// Helper to create authenticated context
function createAuthContext(userType: "client" | "freelancer" = "client"): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-open-id",
    name: "Test User",
    email: "test@example.com",
    loginMethod: "test",
    role: "user",
    userType,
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
      cookie: vi.fn(),
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

// Helper to create unauthenticated context
function createUnauthContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      cookie: vi.fn(),
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("AI Assistant Router", () => {
  const ctx = createAuthContext();
  const caller = appRouter.createCaller(ctx);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe("suggestJobTitles", () => {
    it("should generate job title suggestions successfully", async () => {
      // Mock LLM response
      mockInvokeLLM.mockResolvedValueOnce({
        id: "test-id",
        created: Date.now(),
        model: "test-model",
        choices: [
          {
            index: 0,
            message: {
              role: "assistant",
              content: '["Senior React Developer", "Full Stack Engineer", "Frontend Specialist", "Web Application Developer", "JavaScript Expert"]',
            },
            finish_reason: "stop",
          },
        ],
      });

      const result = await caller.ai.suggestJobTitles({
        category: "technology-it",
        subCategory: "web-development",
        keywords: "React, TypeScript",
        language: "en",
      });

      expect(result.titles).toHaveLength(5);
      expect(result.titles).toContain("Senior React Developer");
      expect(mockInvokeLLM).toHaveBeenCalledTimes(1);
    });

    it("should handle LLM response with extra text around JSON", async () => {
      // Mock LLM response with extra text
      mockInvokeLLM.mockResolvedValueOnce({
        id: "test-id",
        created: Date.now(),
        model: "test-model",
        choices: [
          {
            index: 0,
            message: {
              role: "assistant",
              content: 'Here are some suggestions:\n["Title 1", "Title 2", "Title 3", "Title 4", "Title 5"]\nHope these help!',
            },
            finish_reason: "stop",
          },
        ],
      });

      const result = await caller.ai.suggestJobTitles({
        category: "design-creative",
        language: "en",
      });

      expect(result.titles).toHaveLength(5);
      expect(result.titles[0]).toBe("Title 1");
    });

    it("should return empty array when LLM returns invalid JSON", async () => {
      mockInvokeLLM.mockResolvedValueOnce({
        id: "test-id",
        created: Date.now(),
        model: "test-model",
        choices: [
          {
            index: 0,
            message: {
              role: "assistant",
              content: "Sorry, I cannot generate titles right now.",
            },
            finish_reason: "stop",
          },
        ],
      });

      const result = await caller.ai.suggestJobTitles({
        category: "technology-it",
        language: "en",
      });

      expect(result.titles).toHaveLength(0);
    });

    it("should support Traditional Chinese language", async () => {
      mockInvokeLLM.mockResolvedValueOnce({
        id: "test-id",
        created: Date.now(),
        model: "test-model",
        choices: [
          {
            index: 0,
            message: {
              role: "assistant",
              content: '["資深React開發工程師", "全端工程師", "前端專家", "網頁應用程式開發員", "JavaScript專家"]',
            },
            finish_reason: "stop",
          },
        ],
      });

      const result = await caller.ai.suggestJobTitles({
        category: "technology-it",
        language: "zh-TW",
      });

      expect(result.titles).toHaveLength(5);
      expect(result.titles[0]).toBe("資深React開發工程師");
      
      // Verify the prompt includes Traditional Chinese instruction
      const callArgs = mockInvokeLLM.mock.calls[0][0];
      expect(callArgs.messages[1].content).toContain("繁體中文");
    });

    it("should throw error when LLM call fails", async () => {
      mockInvokeLLM.mockRejectedValueOnce(new Error("LLM service unavailable"));

      await expect(
        caller.ai.suggestJobTitles({
          category: "technology-it",
          language: "en",
        })
      ).rejects.toThrow("Failed to generate job title suggestions");
    });
  });

  describe("generateJobDescription", () => {
    it("should generate job description successfully", async () => {
      const mockDescription = `## Overview
We are looking for an experienced React developer to join our team.

## Responsibilities
- Build modern web applications
- Collaborate with designers
- Write clean, maintainable code

## Requirements
- 3+ years of React experience
- Strong TypeScript skills
- Experience with REST APIs`;

      mockInvokeLLM.mockResolvedValueOnce({
        id: "test-id",
        created: Date.now(),
        model: "test-model",
        choices: [
          {
            index: 0,
            message: {
              role: "assistant",
              content: mockDescription,
            },
            finish_reason: "stop",
          },
        ],
      });

      const result = await caller.ai.generateJobDescription({
        title: "Senior React Developer",
        category: "technology-it",
        subCategory: "web-development",
        skills: ["React", "TypeScript", "Node.js"],
        budgetRange: "HKD 50000 - 80000",
        locationType: "remote",
        duration: "3 months",
        language: "en",
      });

      expect(result.description).toContain("Overview");
      expect(result.description).toContain("Responsibilities");
      expect(result.description).toContain("Requirements");
      expect(mockInvokeLLM).toHaveBeenCalledTimes(1);
    });

    it("should include all provided context in the prompt", async () => {
      mockInvokeLLM.mockResolvedValueOnce({
        id: "test-id",
        created: Date.now(),
        model: "test-model",
        choices: [
          {
            index: 0,
            message: {
              role: "assistant",
              content: "Test description",
            },
            finish_reason: "stop",
          },
        ],
      });

      await caller.ai.generateJobDescription({
        title: "UI/UX Designer",
        category: "design-creative",
        skills: ["Figma", "Adobe XD"],
        locationType: "hybrid",
        additionalContext: "Startup environment, fast-paced",
        language: "en",
      });

      const callArgs = mockInvokeLLM.mock.calls[0][0];
      const prompt = callArgs.messages[1].content as string;
      
      expect(prompt).toContain("UI/UX Designer");
      expect(prompt).toContain("design-creative");
      expect(prompt).toContain("Figma, Adobe XD");
      expect(prompt).toContain("hybrid");
      expect(prompt).toContain("Startup environment");
    });

    it("should throw error when LLM returns invalid response", async () => {
      mockInvokeLLM.mockResolvedValueOnce({
        id: "test-id",
        created: Date.now(),
        model: "test-model",
        choices: [
          {
            index: 0,
            message: {
              role: "assistant",
              content: ["invalid", "array", "response"] as any,
            },
            finish_reason: "stop",
          },
        ],
      });

      await expect(
        caller.ai.generateJobDescription({
          title: "Test Job",
          language: "en",
        })
      ).rejects.toThrow("Failed to generate job description");
    });
  });

  describe("improveJobDescription", () => {
    it("should improve existing job description", async () => {
      const improvedDescription = `## Overview
We are seeking a talented developer to join our innovative team.

## Key Responsibilities
- Design and implement scalable web applications
- Collaborate closely with cross-functional teams
- Ensure code quality through testing and reviews

## Requirements
- 5+ years of professional development experience
- Expert-level JavaScript/TypeScript skills
- Strong problem-solving abilities`;

      mockInvokeLLM.mockResolvedValueOnce({
        id: "test-id",
        created: Date.now(),
        model: "test-model",
        choices: [
          {
            index: 0,
            message: {
              role: "assistant",
              content: improvedDescription,
            },
            finish_reason: "stop",
          },
        ],
      });

      const result = await caller.ai.improveJobDescription({
        currentDescription: "Looking for a developer. Must know JavaScript.",
        title: "Senior Developer",
        improvementFocus: "detail",
        language: "en",
      });

      expect(result.description).toContain("Overview");
      expect(result.description.length).toBeGreaterThan(100);
    });

    it("should apply different improvement focuses", async () => {
      mockInvokeLLM.mockResolvedValueOnce({
        id: "test-id",
        created: Date.now(),
        model: "test-model",
        choices: [
          {
            index: 0,
            message: {
              role: "assistant",
              content: "Improved description with clarity focus",
            },
            finish_reason: "stop",
          },
        ],
      });

      await caller.ai.improveJobDescription({
        currentDescription: "Need developer for project.",
        improvementFocus: "clarity",
        language: "en",
      });

      const callArgs = mockInvokeLLM.mock.calls[0][0];
      const prompt = callArgs.messages[1].content as string;
      
      // The prompt should contain the clarity-focused instruction
      expect(prompt).toContain("clearer and easier to understand");
      expect(prompt).toContain("Need developer for project.");
    });

    it("should support Simplified Chinese language", async () => {
      mockInvokeLLM.mockResolvedValueOnce({
        id: "test-id",
        created: Date.now(),
        model: "test-model",
        choices: [
          {
            index: 0,
            message: {
              role: "assistant",
              content: "改进后的职位描述",
            },
            finish_reason: "stop",
          },
        ],
      });

      await caller.ai.improveJobDescription({
        currentDescription: "需要开发人员",
        improvementFocus: "professionalism",
        language: "zh-CN",
      });

      const callArgs = mockInvokeLLM.mock.calls[0][0];
      const prompt = callArgs.messages[1].content as string;
      
      expect(prompt).toContain("简体中文");
    });

    it("should throw error when LLM call fails", async () => {
      mockInvokeLLM.mockRejectedValueOnce(new Error("Network error"));

      await expect(
        caller.ai.improveJobDescription({
          currentDescription: "Test description",
          improvementFocus: "all",
          language: "en",
        })
      ).rejects.toThrow("Failed to improve job description");
    });
  });
});

describe("AI Assistant - Unauthenticated Access", () => {
  it("should reject unauthenticated requests for suggestJobTitles", async () => {
    const ctx = createUnauthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.ai.suggestJobTitles({
        category: "technology-it",
        language: "en",
      })
    ).rejects.toThrow();
  });

  it("should reject unauthenticated requests for generateJobDescription", async () => {
    const ctx = createUnauthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.ai.generateJobDescription({
        title: "Test Job",
        language: "en",
      })
    ).rejects.toThrow();
  });

  it("should reject unauthenticated requests for improveJobDescription", async () => {
    const ctx = createUnauthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.ai.improveJobDescription({
        currentDescription: "Test",
        improvementFocus: "all",
        language: "en",
      })
    ).rejects.toThrow();
  });
});
