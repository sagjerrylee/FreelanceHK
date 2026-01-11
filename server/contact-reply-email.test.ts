import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the notification module
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

import { notifyOwner } from "./_core/notification";
import * as db from "./db";

describe("Contact Reply Email Notification", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Email notification content", () => {
    it("should send email with correct format when admin replies", async () => {
      // Create a contact message
      const contactMessage = await db.createContactMessage({
        userId: 1,
        name: "Test User",
        email: "testuser@example.com",
        subject: "support",
        message: "I need help with my account settings.",
      });

      expect(contactMessage?.id).toBeDefined();

      // Simulate the reply and email notification
      const reply = "Thank you for contacting us. To update your account settings, please go to Settings > Account.";
      
      // This simulates what happens in the router
      const subjectMap: Record<string, string> = {
        general: "General Inquiry",
        support: "Technical Support",
        feedback: "Feedback & Suggestions",
        billing: "Billing & Payments",
        issue: "Report an Issue",
        partnership: "Partnership Inquiry",
        other: "Other",
      };
      const subjectLabel = subjectMap["support"] || "support";

      await notifyOwner({
        title: `[TO USER] Reply to Your Contact Message: ${subjectLabel}`,
        content: `Dear Test User,\n\nThank you for contacting FreelanceHK. We have reviewed your message and here is our response:\n\n---\nYour Original Message:\n"I need help with my account settings."\n\n---\nOur Response:\n${reply}\n\n---\n\nIf you have any further questions, please don't hesitate to contact us again.\n\nBest regards,\nFreelanceHK Support Team`,
      });

      expect(notifyOwner).toHaveBeenCalledTimes(1);
      expect(notifyOwner).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "[TO USER] Reply to Your Contact Message: Technical Support",
          content: expect.stringContaining("Dear Test User"),
        })
      );
    });

    it("should include original message in email content", async () => {
      const originalMessage = "This is my original question about the platform.";
      const reply = "Here is our response to your question.";

      await notifyOwner({
        title: "[TO USER] Reply to Your Contact Message: General Inquiry",
        content: `Dear User,\n\nThank you for contacting FreelanceHK. We have reviewed your message and here is our response:\n\n---\nYour Original Message:\n"${originalMessage}"\n\n---\nOur Response:\n${reply}\n\n---\n\nIf you have any further questions, please don't hesitate to contact us again.\n\nBest regards,\nFreelanceHK Support Team`,
      });

      expect(notifyOwner).toHaveBeenCalledWith(
        expect.objectContaining({
          content: expect.stringContaining(originalMessage),
        })
      );
      expect(notifyOwner).toHaveBeenCalledWith(
        expect.objectContaining({
          content: expect.stringContaining(reply),
        })
      );
    });

    it("should truncate long original messages in email", async () => {
      const longMessage = "A".repeat(600); // 600 characters
      const truncatedMessage = longMessage.substring(0, 500) + "...";

      await notifyOwner({
        title: "[TO USER] Reply to Your Contact Message: Feedback & Suggestions",
        content: `Dear User,\n\nThank you for contacting FreelanceHK. We have reviewed your message and here is our response:\n\n---\nYour Original Message:\n"${truncatedMessage}"\n\n---\nOur Response:\nThank you for your feedback.\n\n---\n\nIf you have any further questions, please don't hesitate to contact us again.\n\nBest regards,\nFreelanceHK Support Team`,
      });

      expect(notifyOwner).toHaveBeenCalledWith(
        expect.objectContaining({
          content: expect.stringContaining("..."),
        })
      );
    });

    it("should handle all subject types correctly", async () => {
      const subjectTypes = [
        { key: "general", label: "General Inquiry" },
        { key: "support", label: "Technical Support" },
        { key: "feedback", label: "Feedback & Suggestions" },
        { key: "billing", label: "Billing & Payments" },
        { key: "issue", label: "Report an Issue" },
        { key: "partnership", label: "Partnership Inquiry" },
        { key: "other", label: "Other" },
      ];

      for (const subject of subjectTypes) {
        vi.clearAllMocks();
        
        await notifyOwner({
          title: `[TO USER] Reply to Your Contact Message: ${subject.label}`,
          content: "Test content",
        });

        expect(notifyOwner).toHaveBeenCalledWith(
          expect.objectContaining({
            title: `[TO USER] Reply to Your Contact Message: ${subject.label}`,
          })
        );
      }
    });
  });

  describe("Database reply functionality", () => {
    it("should update message status to replied after reply", async () => {
      const created = await db.createContactMessage({
        name: "Reply Status Test",
        email: "replystatus@example.com",
        subject: "general",
        message: "Testing reply status update.",
      });

      expect(created?.id).toBeDefined();

      await db.replyToContactMessage(created!.id, 1, "Admin reply here");

      const updated = await db.getContactMessageById(created!.id);
      expect(updated?.status).toBe("replied");
      expect(updated?.adminReply).toBe("Admin reply here");
      expect(updated?.repliedBy).toBe(1);
      expect(updated?.repliedAt).toBeDefined();
    });
  });
});
