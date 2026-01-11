import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { users, freelancerProfiles, jobs, skills, freelancerSkills, jobSkills } from "./drizzle/schema.ts";
import { randomUUID } from "crypto";

// Database connection
const connection = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(connection);

// Job categories for variety
const jobCategories = [
  { id: "technology-it", subCategories: ["software-development", "web-development", "mobile-app-development", "data-science-analytics", "ai-machine-learning", "cybersecurity", "cloud-computing-devops"] },
  { id: "design-creative", subCategories: ["graphic-design", "ui-ux-design", "product-design", "branding-identity-design", "illustration", "video-editing", "photography"] },
  { id: "writing-translation", subCategories: ["content-writing", "copywriting", "technical-writing", "translation", "editing-proofreading"] },
  { id: "marketing-sales", subCategories: ["digital-marketing", "social-media-management", "seo-sem", "email-marketing", "content-marketing"] },
  { id: "business-finance-consulting", subCategories: ["business-consulting", "financial-analysis", "accounting-bookkeeping", "market-research"] },
  { id: "legal-compliance", subCategories: ["legal-consulting", "contract-drafting-review", "compliance-advisory"] },
  { id: "data-ai-automation", subCategories: ["data-engineering", "data-visualization", "ai-model-development", "prompt-engineering"] },
  { id: "ecommerce-product", subCategories: ["ecommerce-store-setup", "shopify-woocommerce-development", "product-management"] },
  { id: "administrative-support", subCategories: ["virtual-assistance", "data-entry", "customer-support"] },
  { id: "education-training", subCategories: ["online-tutoring", "corporate-training", "instructional-design"] },
  { id: "media-communications", subCategories: ["public-relations", "corporate-communications", "community-management"] },
  { id: "engineering-architecture", subCategories: ["civil-engineering", "architectural-design", "interior-design"] },
  { id: "healthcare-life-sciences", subCategories: ["medical-writing", "healthcare-consulting", "clinical-research"] },
  { id: "events-hospitality", subCategories: ["event-planning", "wedding-planning", "venue-sourcing"] },
  { id: "driving-transport", subCategories: ["private-driver", "delivery-driver", "courier-driver", "executive-driver"] },
];

// Locations in Hong Kong
const locations = [
  "Central, Hong Kong",
  "Causeway Bay, Hong Kong",
  "Tsim Sha Tsui, Kowloon",
  "Mong Kok, Kowloon",
  "Wan Chai, Hong Kong",
  "Admiralty, Hong Kong",
  "Kwun Tong, Kowloon",
  "Sha Tin, New Territories",
  "Tuen Mun, New Territories",
  "Tai Po, New Territories",
  "Remote",
  "Hong Kong Island",
  "Kowloon",
  "New Territories",
];

// Skills by category
const skillsByCategory = {
  "technology-it": ["JavaScript", "TypeScript", "React", "Node.js", "Python", "Java", "AWS", "Docker", "Kubernetes", "PostgreSQL", "MongoDB", "GraphQL", "REST API", "Git", "CI/CD"],
  "design-creative": ["Figma", "Adobe Photoshop", "Adobe Illustrator", "Sketch", "InVision", "After Effects", "Premiere Pro", "UI Design", "UX Research", "Wireframing", "Prototyping"],
  "writing-translation": ["English Writing", "Chinese Writing", "Translation EN-ZH", "Copywriting", "SEO Writing", "Technical Documentation", "Proofreading", "Content Strategy"],
  "marketing-sales": ["Google Ads", "Facebook Ads", "SEO", "SEM", "Email Marketing", "Social Media Marketing", "Content Marketing", "Analytics", "HubSpot", "Salesforce"],
  "business-finance-consulting": ["Financial Modeling", "Excel", "PowerBI", "Tableau", "Business Analysis", "Project Management", "Strategy Consulting", "Market Research"],
  "data-ai-automation": ["Python", "R", "SQL", "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "Data Visualization", "ETL", "Spark"],
};

// Client names
const clientNames = [
  "TechVentures HK Ltd",
  "Creative Solutions Co",
  "Digital Marketing Pro",
  "Finance Advisory Group",
  "StartupHub Hong Kong",
  "E-Commerce Masters",
  "Legal Eagles Consulting",
  "Media Productions HK",
  "Education First Academy",
  "Healthcare Innovations",
];

// Freelancer names
const freelancerNames = [
  "Alex Chen", "Sarah Wong", "Michael Lam", "Emily Leung", "David Ng",
  "Jessica Chan", "Kevin Ho", "Rachel Yip", "Thomas Chow", "Michelle Fung",
  "Andrew Tam", "Sophia Lee", "Ryan Kwok", "Olivia Yeung", "Daniel Hui",
  "Amanda Tse", "Jason Pang", "Christina Lo", "Vincent Cheung", "Grace Lau",
];

// Job titles templates
const jobTitleTemplates = {
  "technology-it": [
    "Senior {skill} Developer Needed",
    "Full Stack Developer for Web Application",
    "Mobile App Developer (iOS/Android)",
    "DevOps Engineer for Cloud Migration",
    "Data Scientist for Analytics Project",
    "Backend Developer - {skill}",
    "Frontend Developer - React/Vue",
    "Software Engineer - Startup",
  ],
  "design-creative": [
    "UI/UX Designer for Mobile App",
    "Graphic Designer for Brand Refresh",
    "Video Editor for Marketing Campaign",
    "Logo and Brand Identity Designer",
    "Product Designer for SaaS Platform",
    "Motion Graphics Artist Needed",
    "Photographer for Corporate Event",
  ],
  "writing-translation": [
    "Content Writer for Tech Blog",
    "Chinese-English Translator",
    "Technical Writer for API Documentation",
    "Copywriter for Marketing Materials",
    "SEO Content Specialist",
    "Proofreader for Legal Documents",
  ],
  "marketing-sales": [
    "Digital Marketing Manager",
    "Social Media Specialist",
    "SEO Expert for E-commerce Site",
    "PPC Campaign Manager",
    "Email Marketing Specialist",
    "Growth Hacker for Startup",
  ],
  "business-finance-consulting": [
    "Financial Analyst for Investment Report",
    "Business Consultant for Strategy",
    "Accountant for Monthly Bookkeeping",
    "Market Research Analyst",
    "Project Manager for IT Implementation",
  ],
  "data-ai-automation": [
    "Machine Learning Engineer",
    "Data Engineer for ETL Pipeline",
    "AI Chatbot Developer",
    "Data Visualization Specialist",
    "Prompt Engineer for LLM Applications",
  ],
  "driving-transport": [
    "Private Driver for Executive",
    "Delivery Driver - Part Time",
    "Courier for Document Delivery",
    "Personal Chauffeur Needed",
    "Long-Haul Driver for Logistics",
  ],
};

// Job descriptions templates
const jobDescriptions = [
  "We are looking for an experienced professional to join our team on a project basis. The ideal candidate should have strong communication skills and be able to work independently.",
  "Our company is seeking a talented individual to help us with an exciting new project. You will be working closely with our team to deliver high-quality results.",
  "This is a great opportunity for someone looking to work with a dynamic team on challenging projects. We value creativity, attention to detail, and timely delivery.",
  "We need a skilled professional to help us achieve our business goals. The successful candidate will have relevant experience and a proven track record.",
  "Join our team for this exciting freelance opportunity. We offer competitive rates and flexible working arrangements.",
];

// Currencies
const currencies = ["HKD", "USD", "CNY"];

// Budget ranges by category
const budgetRanges = {
  "technology-it": { min: 5000, max: 80000 },
  "design-creative": { min: 3000, max: 50000 },
  "writing-translation": { min: 1000, max: 20000 },
  "marketing-sales": { min: 5000, max: 60000 },
  "business-finance-consulting": { min: 8000, max: 100000 },
  "data-ai-automation": { min: 10000, max: 120000 },
  "driving-transport": { min: 500, max: 15000 },
  default: { min: 2000, max: 30000 },
};

// Helper functions
function randomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateJobTitle(category) {
  const templates = jobTitleTemplates[category] || jobTitleTemplates["technology-it"];
  let title = randomElement(templates);
  const skills = skillsByCategory[category] || skillsByCategory["technology-it"];
  title = title.replace("{skill}", randomElement(skills));
  return title;
}

function generateBudget(category) {
  const range = budgetRanges[category] || budgetRanges.default;
  const min = randomInt(range.min, range.max * 0.6);
  const max = randomInt(min + 1000, range.max);
  return { min: min.toString(), max: max.toString() };
}

async function seedData() {
  console.log("Starting seed data generation...");

  // Create 10 clients
  console.log("Creating 10 clients...");
  const clientIds = [];
  for (let i = 0; i < 10; i++) {
    const openId = `test-client-${randomUUID()}`;
    const result = await db.insert(users).values({
      openId,
      name: clientNames[i],
      email: `client${i + 1}@test.freelancehk.com`,
      loginMethod: "test",
      role: "user",
      userType: "client",
    });
    clientIds.push(result[0].insertId);
    console.log(`  Created client: ${clientNames[i]} (ID: ${result[0].insertId})`);
  }

  // Create 20 freelancers
  console.log("\nCreating 20 freelancers...");
  const freelancerIds = [];
  for (let i = 0; i < 20; i++) {
    const openId = `test-freelancer-${randomUUID()}`;
    const result = await db.insert(users).values({
      openId,
      name: freelancerNames[i],
      email: `freelancer${i + 1}@test.freelancehk.com`,
      loginMethod: "test",
      role: "user",
      userType: "freelancer",
    });
    freelancerIds.push(result[0].insertId);
    console.log(`  Created freelancer user: ${freelancerNames[i]} (ID: ${result[0].insertId})`);
  }

  // Create freelancer profiles
  console.log("\nCreating freelancer profiles...");
  const profileIds = [];
  const freelancerTitles = [
    "Senior Full Stack Developer",
    "UI/UX Designer",
    "Digital Marketing Specialist",
    "Content Writer & Translator",
    "Financial Consultant",
    "Data Scientist",
    "Graphic Designer",
    "Mobile App Developer",
    "SEO Expert",
    "Business Analyst",
    "Video Editor & Motion Designer",
    "Technical Writer",
    "Social Media Manager",
    "Project Manager",
    "DevOps Engineer",
    "Machine Learning Engineer",
    "Copywriter",
    "Web Developer",
    "Product Designer",
    "Virtual Assistant",
  ];

  const introductions = [
    "Experienced professional with over 5 years in the industry. I deliver high-quality work on time and within budget.",
    "Passionate about creating innovative solutions. I bring creativity and technical expertise to every project.",
    "Detail-oriented professional committed to excellence. I work closely with clients to understand their needs.",
    "Results-driven specialist with a proven track record. I focus on delivering measurable outcomes.",
    "Creative problem solver with strong analytical skills. I enjoy tackling complex challenges.",
  ];

  const categoryPreferences = [
    ["technology-it", "data-ai-automation"],
    ["design-creative", "marketing-sales"],
    ["writing-translation", "media-communications"],
    ["marketing-sales", "ecommerce-product"],
    ["business-finance-consulting", "legal-compliance"],
    ["technology-it", "ecommerce-product"],
    ["design-creative", "media-communications"],
    ["education-training", "writing-translation"],
    ["administrative-support", "business-finance-consulting"],
    ["driving-transport", "events-hospitality"],
  ];

  for (let i = 0; i < 20; i++) {
    const profileResult = await db.insert(freelancerProfiles).values({
      userId: freelancerIds[i],
      title: freelancerTitles[i],
      introduction: randomElement(introductions),
      experience: `${randomInt(2, 15)} years of professional experience in ${freelancerTitles[i].toLowerCase()}.`,
      location: randomElement(locations),
      availability: randomElement(["available", "busy", "available", "available"]),
      portfolioUrl: `https://portfolio.example.com/${freelancerNames[i].toLowerCase().replace(" ", "-")}`,
      preferredJobCategories: categoryPreferences[i % categoryPreferences.length],
    });
    profileIds.push(profileResult[0].insertId);
    console.log(`  Created profile for: ${freelancerNames[i]}`);
  }

  // Create skills
  console.log("\nCreating skills...");
  const allSkills = [];
  const skillIds = {};
  
  for (const [category, categorySkills] of Object.entries(skillsByCategory)) {
    for (const skillName of categorySkills) {
      if (!skillIds[skillName]) {
        try {
          const result = await db.insert(skills).values({
            name: skillName,
            category: category,
          });
          skillIds[skillName] = result[0].insertId;
          allSkills.push({ id: result[0].insertId, name: skillName, category });
        } catch (e) {
          // Skill might already exist
          const existing = await db.select().from(skills).where({ name: skillName }).limit(1);
          if (existing.length > 0) {
            skillIds[skillName] = existing[0].id;
            allSkills.push({ id: existing[0].id, name: skillName, category });
          }
        }
      }
    }
  }
  console.log(`  Created/found ${Object.keys(skillIds).length} skills`);

  // Assign skills to freelancers
  console.log("\nAssigning skills to freelancers...");
  const proficiencyLevels = ["beginner", "intermediate", "advanced", "expert"];
  
  for (let i = 0; i < 20; i++) {
    const numSkills = randomInt(3, 8);
    const assignedSkills = new Set();
    
    for (let j = 0; j < numSkills; j++) {
      const skill = randomElement(allSkills);
      if (!assignedSkills.has(skill.id)) {
        assignedSkills.add(skill.id);
        await db.insert(freelancerSkills).values({
          freelancerId: profileIds[i],
          skillId: skill.id,
          proficiencyLevel: randomElement(proficiencyLevels),
        });
      }
    }
    console.log(`  Assigned ${assignedSkills.size} skills to ${freelancerNames[i]}`);
  }

  // Create 100 jobs
  console.log("\nCreating 100 jobs...");
  const jobIds = [];
  const locationTypes = ["remote", "onsite", "hybrid"];
  const budgetTypes = ["fixed", "hourly"];
  const durations = ["1 week", "2 weeks", "1 month", "2-3 months", "3-6 months", "6+ months", "Ongoing"];

  for (let i = 0; i < 100; i++) {
    const category = randomElement(jobCategories);
    const subCategory = category.subCategories.length > 0 ? randomElement(category.subCategories) : null;
    const budget = generateBudget(category.id);
    const clientId = clientIds[i % 10]; // Distribute jobs among 10 clients (10 jobs each)

    const result = await db.insert(jobs).values({
      clientId,
      title: generateJobTitle(category.id),
      description: randomElement(jobDescriptions) + `\n\nProject #${i + 1}`,
      category: category.id,
      subCategory,
      requirements: `- ${randomInt(2, 5)}+ years of relevant experience\n- Strong communication skills\n- Ability to work independently\n- Attention to detail`,
      budgetMin: budget.min,
      budgetMax: budget.max,
      budgetType: randomElement(budgetTypes),
      currency: randomElement(currencies),
      location: randomElement(locations),
      locationType: randomElement(locationTypes),
      duration: randomElement(durations),
      status: randomElement(["open", "open", "open", "open", "closed"]), // 80% open, 20% closed
    });
    jobIds.push(result[0].insertId);

    // Add 1-3 required skills to each job
    const numJobSkills = randomInt(1, 3);
    const jobSkillsAdded = new Set();
    for (let k = 0; k < numJobSkills; k++) {
      const skill = randomElement(allSkills);
      if (!jobSkillsAdded.has(skill.id)) {
        jobSkillsAdded.add(skill.id);
        await db.insert(jobSkills).values({
          jobId: result[0].insertId,
          skillId: skill.id,
          importance: randomElement(["required", "preferred", "nice_to_have"]),
        });
      }
    }

    if ((i + 1) % 10 === 0) {
      console.log(`  Created ${i + 1} jobs...`);
    }
  }

  console.log("\n=== Seed Data Summary ===");
  console.log(`Clients created: 10`);
  console.log(`Freelancers created: 20`);
  console.log(`Freelancer profiles created: 20`);
  console.log(`Skills created/found: ${Object.keys(skillIds).length}`);
  console.log(`Jobs created: 100`);
  console.log("\nSeed data generation complete!");

  await connection.end();
}

seedData().catch(console.error);
