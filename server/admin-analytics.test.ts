import { describe, it, expect, beforeAll } from "vitest";
import * as db from "./db";

describe("Admin Analytics API", () => {
  describe("getJobsAnalytics", () => {
    it("should return jobs analytics data for daily range", async () => {
      const result = await db.getJobsAnalytics("daily");
      
      expect(result).toBeDefined();
      expect(result).toHaveProperty("data");
      expect(result).toHaveProperty("statusBreakdown");
      expect(Array.isArray(result.data)).toBe(true);
      expect(Array.isArray(result.statusBreakdown)).toBe(true);
    });

    it("should return jobs analytics data for weekly range", async () => {
      const result = await db.getJobsAnalytics("weekly");
      
      expect(result).toBeDefined();
      expect(result).toHaveProperty("data");
      expect(result).toHaveProperty("statusBreakdown");
    });

    it("should return jobs analytics data for monthly range", async () => {
      const result = await db.getJobsAnalytics("monthly");
      
      expect(result).toBeDefined();
      expect(result).toHaveProperty("data");
      expect(result).toHaveProperty("statusBreakdown");
    });

    it("should return jobs analytics data for yearly range", async () => {
      const result = await db.getJobsAnalytics("yearly");
      
      expect(result).toBeDefined();
      expect(result).toHaveProperty("data");
      expect(result).toHaveProperty("statusBreakdown");
    });

    it("should return status breakdown with count for each status", async () => {
      const result = await db.getJobsAnalytics("monthly");
      
      if (result.statusBreakdown.length > 0) {
        const firstStatus = result.statusBreakdown[0];
        expect(firstStatus).toHaveProperty("status");
        expect(firstStatus).toHaveProperty("count");
        expect(typeof firstStatus.count).toBe("number");
      }
    });
  });

  describe("getUsersAnalytics", () => {
    it("should return users analytics data for daily range", async () => {
      const result = await db.getUsersAnalytics("daily");
      
      expect(result).toBeDefined();
      expect(result).toHaveProperty("data");
      expect(result).toHaveProperty("typeBreakdown");
      expect(Array.isArray(result.data)).toBe(true);
      expect(Array.isArray(result.typeBreakdown)).toBe(true);
    });

    it("should return users analytics data for monthly range", async () => {
      const result = await db.getUsersAnalytics("monthly");
      
      expect(result).toBeDefined();
      expect(result).toHaveProperty("data");
      expect(result).toHaveProperty("typeBreakdown");
    });

    it("should return type breakdown with count for each user type", async () => {
      const result = await db.getUsersAnalytics("monthly");
      
      if (result.typeBreakdown.length > 0) {
        const firstType = result.typeBreakdown[0];
        expect(firstType).toHaveProperty("userType");
        expect(firstType).toHaveProperty("count");
        expect(typeof firstType.count).toBe("number");
      }
    });
  });

  describe("getClientsAnalytics", () => {
    it("should return clients analytics data", async () => {
      const result = await db.getClientsAnalytics("monthly");
      
      expect(result).toBeDefined();
      expect(result).toHaveProperty("data");
      expect(Array.isArray(result.data)).toBe(true);
    });

    it("should return period data with count", async () => {
      const result = await db.getClientsAnalytics("monthly");
      
      if (result.data.length > 0) {
        const firstPeriod = result.data[0];
        expect(firstPeriod).toHaveProperty("period");
        expect(firstPeriod).toHaveProperty("count");
        expect(typeof firstPeriod.period).toBe("string");
        expect(typeof firstPeriod.count).toBe("number");
      }
    });
  });

  describe("getFreelancersAnalytics", () => {
    it("should return freelancers analytics data", async () => {
      const result = await db.getFreelancersAnalytics("monthly");
      
      expect(result).toBeDefined();
      expect(result).toHaveProperty("data");
      expect(Array.isArray(result.data)).toBe(true);
    });
  });

  describe("getApplicationsAnalytics", () => {
    it("should return applications analytics data", async () => {
      const result = await db.getApplicationsAnalytics("monthly");
      
      expect(result).toBeDefined();
      expect(result).toHaveProperty("data");
      expect(result).toHaveProperty("statusBreakdown");
      expect(Array.isArray(result.data)).toBe(true);
      expect(Array.isArray(result.statusBreakdown)).toBe(true);
    });

    it("should return status breakdown for applications", async () => {
      const result = await db.getApplicationsAnalytics("monthly");
      
      if (result.statusBreakdown.length > 0) {
        const firstStatus = result.statusBreakdown[0];
        expect(firstStatus).toHaveProperty("status");
        expect(firstStatus).toHaveProperty("count");
      }
    });
  });

  describe("getJobStatusOverTime", () => {
    it("should return job status over time data", async () => {
      const result = await db.getJobStatusOverTime("monthly");
      
      expect(result).toBeDefined();
      expect(result).toHaveProperty("data");
      expect(Array.isArray(result.data)).toBe(true);
    });

    it("should return data with period, status, and count", async () => {
      const result = await db.getJobStatusOverTime("monthly");
      
      if (result.data.length > 0) {
        const firstItem = result.data[0];
        expect(firstItem).toHaveProperty("period");
        expect(firstItem).toHaveProperty("status");
        expect(firstItem).toHaveProperty("count");
      }
    });
  });
});
