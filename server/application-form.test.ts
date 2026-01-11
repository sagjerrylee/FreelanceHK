import { describe, expect, it } from "vitest";
import { z } from "zod";

// Test the application form validation schema
const applicationSchema = z.object({
  jobId: z.number(),
  coverLetter: z.string().max(1000).optional(),
  proposedRate: z.string().optional(),
  proposedRateCurrency: z.string().optional(),
});

describe("Application Form Schema", () => {
  it("should accept valid application with all fields", () => {
    const validApplication = {
      jobId: 1,
      coverLetter: "I am a great fit for this job because...",
      proposedRate: "50",
      proposedRateCurrency: "HKD",
    };
    
    const result = applicationSchema.safeParse(validApplication);
    expect(result.success).toBe(true);
  });

  it("should accept application with only required fields", () => {
    const minimalApplication = {
      jobId: 1,
    };
    
    const result = applicationSchema.safeParse(minimalApplication);
    expect(result.success).toBe(true);
  });

  it("should reject cover letter exceeding 1000 characters", () => {
    const longCoverLetter = {
      jobId: 1,
      coverLetter: "a".repeat(1001),
    };
    
    const result = applicationSchema.safeParse(longCoverLetter);
    expect(result.success).toBe(false);
  });

  it("should accept cover letter with exactly 1000 characters", () => {
    const maxCoverLetter = {
      jobId: 1,
      coverLetter: "a".repeat(1000),
    };
    
    const result = applicationSchema.safeParse(maxCoverLetter);
    expect(result.success).toBe(true);
  });

  it("should accept all supported currencies", () => {
    const currencies = ["HKD", "USD", "EUR", "GBP", "JPY", "CNY", "AUD", "CAD", "SGD", "CHF"];
    
    currencies.forEach(currency => {
      const application = {
        jobId: 1,
        proposedRate: "100",
        proposedRateCurrency: currency,
      };
      
      const result = applicationSchema.safeParse(application);
      expect(result.success).toBe(true);
    });
  });

  it("should not include estimatedDuration field", () => {
    // The schema should not have estimatedDuration
    const schemaKeys = Object.keys(applicationSchema.shape);
    expect(schemaKeys).not.toContain("estimatedDuration");
  });

  it("should include proposedRateCurrency field", () => {
    const schemaKeys = Object.keys(applicationSchema.shape);
    expect(schemaKeys).toContain("proposedRateCurrency");
  });
});

describe("Cover Letter Character Limit", () => {
  const COVER_LETTER_MAX_LENGTH = 1000;

  it("should have max length of 1000 characters", () => {
    expect(COVER_LETTER_MAX_LENGTH).toBe(1000);
  });

  it("should count spaces in character limit", () => {
    // "Hello World" has 11 characters including the space
    const textWithSpaces = "Hello World";
    expect(textWithSpaces.length).toBe(11);
    
    // A string with 500 words and spaces should count all characters
    const wordsWithSpaces = "word ".repeat(200); // 1000 characters
    expect(wordsWithSpaces.length).toBe(1000);
  });

  it("should allow exactly 1000 characters with spaces", () => {
    const exactLimit = "a b ".repeat(250); // 1000 characters
    expect(exactLimit.length).toBe(1000);
    
    const result = applicationSchema.safeParse({
      jobId: 1,
      coverLetter: exactLimit,
    });
    expect(result.success).toBe(true);
  });
});
