import { describe, it, expect } from "vitest";
import * as db from "./db";

describe("Contact Messages Feature", () => {
  describe("createContactMessage", () => {
    it("should create a contact message and return an id", async () => {
      const result = await db.createContactMessage({
        userId: 1,
        name: "Test User",
        email: "test@example.com",
        subject: "Test Subject",
        message: "This is a test message for the contact form.",
      });

      expect(result).toBeDefined();
      expect(result?.id).toBeDefined();
      expect(typeof result?.id).toBe("number");
    });

    it("should create a contact message without userId (anonymous)", async () => {
      const result = await db.createContactMessage({
        name: "Anonymous User",
        email: "anon@example.com",
        subject: "Anonymous Feedback",
        message: "This is an anonymous message.",
      });

      expect(result).toBeDefined();
      expect(result?.id).toBeDefined();
    });
  });

  describe("getContactMessages", () => {
    it("should return messages with pagination info", async () => {
      const result = await db.getContactMessages({ page: 1, limit: 10 });

      expect(result).toBeDefined();
      expect(result.messages).toBeDefined();
      expect(Array.isArray(result.messages)).toBe(true);
      expect(typeof result.total).toBe("number");
    });

    it("should filter messages by status", async () => {
      const result = await db.getContactMessages({ status: "new", page: 1, limit: 10 });

      expect(result).toBeDefined();
      expect(result.messages).toBeDefined();
      // All returned messages should have status "new"
      result.messages.forEach((msg: any) => {
        expect(msg.status).toBe("new");
      });
    });
  });

  describe("getContactMessageById", () => {
    it("should return a message by ID", async () => {
      // First create a message
      const created = await db.createContactMessage({
        name: "Get By ID Test",
        email: "getbyid@example.com",
        subject: "Get By ID Subject",
        message: "Testing getContactMessageById function.",
      });

      expect(created?.id).toBeDefined();

      // Then retrieve it
      const result = await db.getContactMessageById(created!.id);

      expect(result).toBeDefined();
      expect(result?.id).toBe(created!.id);
      expect(result?.name).toBe("Get By ID Test");
      expect(result?.email).toBe("getbyid@example.com");
    });

    it("should return null for non-existent ID", async () => {
      const result = await db.getContactMessageById(999999);

      expect(result).toBeNull();
    });
  });

  describe("updateContactMessageStatus", () => {
    it("should update message status", async () => {
      // First create a message
      const created = await db.createContactMessage({
        name: "Status Update Test",
        email: "status@example.com",
        subject: "Status Test",
        message: "Testing status update.",
      });

      expect(created?.id).toBeDefined();

      // Update the status
      const updateResult = await db.updateContactMessageStatus(created!.id, "read");
      expect(updateResult).toBe(true);

      // Verify the status was updated
      const updated = await db.getContactMessageById(created!.id);
      expect(updated?.status).toBe("read");
    });
  });

  describe("replyToContactMessage", () => {
    it("should add a reply to a message", async () => {
      // First create a message
      const created = await db.createContactMessage({
        name: "Reply Test",
        email: "reply@example.com",
        subject: "Reply Test Subject",
        message: "Testing reply functionality.",
      });

      expect(created?.id).toBeDefined();

      // Add a reply
      const replyResult = await db.replyToContactMessage(
        created!.id,
        1, // admin user ID
        "Thank you for your message. We will get back to you soon."
      );
      expect(replyResult).toBe(true);

      // Verify the reply was added
      const updated = await db.getContactMessageById(created!.id);
      expect(updated?.status).toBe("replied");
      expect(updated?.adminReply).toBe("Thank you for your message. We will get back to you soon.");
      expect(updated?.repliedBy).toBe(1);
      expect(updated?.repliedAt).toBeDefined();
    });
  });

  describe("getContactMessageStats", () => {
    it("should return message statistics", async () => {
      const result = await db.getContactMessageStats();

      expect(result).toBeDefined();
      expect(typeof result.new).toBe("number");
      expect(typeof result.read).toBe("number");
      expect(typeof result.replied).toBe("number");
      expect(typeof result.closed).toBe("number");
      expect(typeof result.total).toBe("number");
      expect(result.total).toBe(result.new + result.read + result.replied + result.closed);
    });
  });

  describe("getUserContactMessages", () => {
    it("should return messages for a specific user", async () => {
      // Create a message with a specific user ID
      const userId = 1;
      await db.createContactMessage({
        userId,
        name: "User Messages Test",
        email: "usermsg@example.com",
        subject: "User Specific Message",
        message: "Testing user-specific message retrieval.",
      });

      const result = await db.getUserContactMessages(userId);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      // All returned messages should belong to the user
      result.forEach((msg: any) => {
        expect(msg.userId).toBe(userId);
      });
    });
  });
});
