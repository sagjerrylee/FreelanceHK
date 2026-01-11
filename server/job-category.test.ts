import { describe, expect, it } from "vitest";
import { jobCategories, getCategoryName, getSubCategoryName, getSubCategories } from "../shared/jobCategories";

describe("Job Categories", () => {
  it("should have all 23 main categories defined", () => {
    expect(jobCategories.length).toBe(23);
  });

  it("should have Technology & IT category with sub-categories", () => {
    const techCategory = jobCategories.find((c) => c.id === "technology-it");
    expect(techCategory).toBeDefined();
    expect(techCategory?.name).toBe("Technology & IT");
    expect(techCategory?.subCategories.length).toBeGreaterThan(0);
  });

  it("should have Design & Creative category with sub-categories", () => {
    const designCategory = jobCategories.find((c) => c.id === "design-creative");
    expect(designCategory).toBeDefined();
    expect(designCategory?.name).toBe("Design & Creative");
    expect(designCategory?.subCategories.length).toBeGreaterThan(0);
  });

  it("should return correct category name in English", () => {
    const name = getCategoryName("technology-it", "en");
    expect(name).toBe("Technology & IT");
  });

  it("should return correct category name in Traditional Chinese", () => {
    const name = getCategoryName("technology-it", "zh-TW");
    expect(name).toBe("科技與資訊科技");
  });

  it("should return correct category name in Simplified Chinese", () => {
    const name = getCategoryName("technology-it", "zh-CN");
    expect(name).toBe("科技与信息技术");
  });

  it("should return sub-categories for a given category", () => {
    const subCategories = getSubCategories("technology-it");
    expect(subCategories.length).toBeGreaterThan(0);
    expect(subCategories.some((s) => s.id === "software-development")).toBe(true);
  });

  it("should return empty array for invalid category", () => {
    const subCategories = getSubCategories("invalid-category");
    expect(subCategories).toEqual([]);
  });

  it("should return correct sub-category name", () => {
    const name = getSubCategoryName("technology-it", "software-development", "en");
    expect(name).toBe("Software Development");
  });

  it("should return correct sub-category name in Traditional Chinese", () => {
    const name = getSubCategoryName("technology-it", "software-development", "zh-TW");
    expect(name).toBe("軟體開發");
  });

  it("should have all categories with translations", () => {
    jobCategories.forEach((category) => {
      expect(category.name).toBeTruthy();
      expect(category.nameZhTW).toBeTruthy();
      expect(category.nameZhCN).toBeTruthy();
      
      category.subCategories.forEach((sub) => {
        expect(sub.name).toBeTruthy();
        expect(sub.nameZhTW).toBeTruthy();
        expect(sub.nameZhCN).toBeTruthy();
      });
    });
  });
});
