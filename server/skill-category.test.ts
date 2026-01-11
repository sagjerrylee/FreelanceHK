import { describe, expect, it } from "vitest";
import { skillCategories, getSkillCategoryName, getSkillSubCategoryName, getSkillSubCategories, getAllSkillsFlat } from "../shared/skillCategories";

describe("Skill Categories", () => {
  it("should have multiple main skill categories defined", () => {
    expect(skillCategories.length).toBeGreaterThan(10);
  });

  it("should have Core Cognitive Skills category with sub-categories", () => {
    const category = skillCategories.find((c) => c.id === "core-cognitive");
    expect(category).toBeDefined();
    expect(category?.name).toBe("Core Cognitive Skills");
    expect(category?.subCategories.length).toBeGreaterThan(0);
    expect(category?.subCategories.some((s) => s.id === "critical-thinking")).toBe(true);
  });

  it("should have Technology Skills category with sub-categories", () => {
    const category = skillCategories.find((c) => c.id === "technology-skills");
    expect(category).toBeDefined();
    expect(category?.name).toBe("Technology Skills");
    expect(category?.subCategories.length).toBeGreaterThan(0);
  });

  it("should have Core Programming Languages category", () => {
    const category = skillCategories.find((c) => c.id === "core-programming");
    expect(category).toBeDefined();
    expect(category?.name).toBe("Core Programming Languages");
    expect(category?.subCategories.some((s) => s.id === "javascript")).toBe(true);
    expect(category?.subCategories.some((s) => s.id === "python")).toBe(true);
  });

  it("should return correct category name in English", () => {
    const name = getSkillCategoryName("core-cognitive", "en");
    expect(name).toBe("Core Cognitive Skills");
  });

  it("should return correct category name in Traditional Chinese", () => {
    const name = getSkillCategoryName("core-cognitive", "zh-TW");
    expect(name).toBe("核心認知技能");
  });

  it("should return correct category name in Simplified Chinese", () => {
    const name = getSkillCategoryName("core-cognitive", "zh-CN");
    expect(name).toBe("核心认知技能");
  });

  it("should return sub-categories for a given category", () => {
    const subCategories = getSkillSubCategories("core-programming");
    expect(subCategories.length).toBeGreaterThan(0);
    expect(subCategories.some((s) => s.id === "javascript")).toBe(true);
  });

  it("should return empty array for invalid category", () => {
    const subCategories = getSkillSubCategories("invalid-category");
    expect(subCategories).toEqual([]);
  });

  it("should return correct sub-category name", () => {
    const name = getSkillSubCategoryName("core-programming", "javascript", "en");
    expect(name).toBe("JavaScript");
  });

  it("should return correct sub-category name in Traditional Chinese", () => {
    const name = getSkillSubCategoryName("communication", "verbal-communication", "zh-TW");
    expect(name).toBe("口頭溝通");
  });

  it("should have all categories with translations", () => {
    skillCategories.forEach((category) => {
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

  it("should return all skills flattened", () => {
    const allSkills = getAllSkillsFlat();
    expect(allSkills.length).toBeGreaterThan(50);
    expect(allSkills[0]).toHaveProperty("categoryId");
    expect(allSkills[0]).toHaveProperty("categoryName");
    expect(allSkills[0]).toHaveProperty("skill");
  });

  it("should have Web & Frontend Tools category", () => {
    const category = skillCategories.find((c) => c.id === "web-frontend");
    expect(category).toBeDefined();
    expect(category?.subCategories.some((s) => s.id === "react")).toBe(true);
    expect(category?.subCategories.some((s) => s.id === "vue")).toBe(true);
    expect(category?.subCategories.some((s) => s.id === "angular")).toBe(true);
  });

  it("should have Cloud Services category", () => {
    const category = skillCategories.find((c) => c.id === "cloud-services");
    expect(category).toBeDefined();
    expect(category?.subCategories.some((s) => s.id === "aws")).toBe(true);
    expect(category?.subCategories.some((s) => s.id === "azure")).toBe(true);
    expect(category?.subCategories.some((s) => s.id === "gcp")).toBe(true);
  });
});
