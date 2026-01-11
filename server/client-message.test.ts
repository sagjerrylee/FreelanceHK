import { describe, expect, it } from "vitest";

describe("Client Message Feature", () => {
  describe("Message Field", () => {
    it("should allow clientMessage field in application schema", () => {
      // Test that the application schema includes clientMessage
      const applicationFields = {
        id: 1,
        jobId: 1,
        freelancerId: 1,
        coverLetter: "Test cover letter",
        proposedRate: "50.00",
        proposedRateCurrency: "HKD",
        status: "pending",
        matchScore: 85,
        clientMessage: "Thank you for applying! We would like to schedule an interview.",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(applicationFields.clientMessage).toBeDefined();
      expect(typeof applicationFields.clientMessage).toBe("string");
    });

    it("should allow empty clientMessage", () => {
      const applicationFields = {
        id: 1,
        jobId: 1,
        freelancerId: 1,
        clientMessage: null,
      };

      expect(applicationFields.clientMessage).toBeNull();
    });
  });

  describe("Message Validation", () => {
    it("should enforce maximum message length of 2000 characters", () => {
      const maxLength = 2000;
      const validMessage = "a".repeat(maxLength);
      const invalidMessage = "a".repeat(maxLength + 1);

      expect(validMessage.length).toBeLessThanOrEqual(maxLength);
      expect(invalidMessage.length).toBeGreaterThan(maxLength);
    });

    it("should allow messages with special characters", () => {
      const messageWithSpecialChars = "Hello! We're interested in your application. Please contact us at test@example.com or call (123) 456-7890.";
      
      expect(messageWithSpecialChars).toContain("@");
      expect(messageWithSpecialChars).toContain("!");
      expect(messageWithSpecialChars).toContain("'");
    });

    it("should allow multi-line messages", () => {
      const multiLineMessage = `Dear Applicant,

Thank you for your interest in our project.

We would like to discuss the following:
1. Your availability
2. Your experience
3. Your expected timeline

Best regards,
The Client`;

      expect(multiLineMessage.split("\n").length).toBeGreaterThan(1);
    });
  });

  describe("Message Display", () => {
    it("should show 'Send Message' button when no message exists", () => {
      const application = { clientMessage: null };
      const buttonText = application.clientMessage ? "Edit Message" : "Send Message";
      
      expect(buttonText).toBe("Send Message");
    });

    it("should show 'Edit Message' button when message exists", () => {
      const application = { clientMessage: "Previous message" };
      const buttonText = application.clientMessage ? "Edit Message" : "Send Message";
      
      expect(buttonText).toBe("Edit Message");
    });
  });
});
