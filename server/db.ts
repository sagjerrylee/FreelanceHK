import { eq, desc, asc, and, inArray, sql, like, or, gte, lte, gt, count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  freelancerProfiles,
  InsertFreelancerProfile,
  skills,
  InsertSkill,
  freelancerSkills,
  InsertFreelancerSkill,
  jobs,
  InsertJob,
  jobSkills,
  InsertJobSkill,
  applications,
  InsertApplication,
  conversations,
  InsertConversation,
  messages,
  InsertMessage,
  typingStatus,
  jobRecommendations,
  InsertJobRecommendation,
  notificationPreferences,
  InsertNotificationPreference,
  savedJobs,
  InsertSavedJob,
  notifications,
  InsertNotification,
  savedJobNotifications,
  InsertSavedJobNotification,
  contactMessages,
  InsertContactMessage,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ==================== USER QUERIES ====================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserType(userId: number, userType: "client" | "freelancer") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({ userType }).where(eq(users.id, userId));
}

// ==================== FREELANCER PROFILE QUERIES ====================

export async function createFreelancerProfile(profile: InsertFreelancerProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(freelancerProfiles).values(profile);
  return result[0].insertId;
}

export async function updateFreelancerProfile(userId: number, profile: Partial<InsertFreelancerProfile>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(freelancerProfiles).set(profile).where(eq(freelancerProfiles.userId, userId));
}

export async function updateFreelancerProfilePicture(userId: number, profilePicture: string | null) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(freelancerProfiles).set({ profilePicture }).where(eq(freelancerProfiles.userId, userId));
}

export async function updateFreelancerJobCategories(userId: number, preferredJobCategories: string[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(freelancerProfiles).set({ preferredJobCategories }).where(eq(freelancerProfiles.userId, userId));
}

export async function getFreelancerProfileByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(freelancerProfiles).where(eq(freelancerProfiles.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getFreelancerProfileById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(freelancerProfiles).where(eq(freelancerProfiles.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllFreelancers(filters?: { skillIds?: number[]; availability?: string; search?: string }) {
  const db = await getDb();
  if (!db) return [];

  let query = db
    .select({
      profile: freelancerProfiles,
      user: users,
    })
    .from(freelancerProfiles)
    .innerJoin(users, eq(freelancerProfiles.userId, users.id));

  const conditions = [];

  if (filters?.availability) {
    conditions.push(eq(freelancerProfiles.availability, filters.availability as any));
  }

  // Apply non-search conditions first
  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  let results = await query;

  // If search term provided, do comprehensive search across all fields
  if (filters?.search) {
    const searchTerm = filters.search.toLowerCase();
    
    // Get all freelancer IDs to fetch their skills
    const freelancerIds = results.map((r) => r.profile.id);
    
    // Fetch all skills for these freelancers
    const allSkillsData = freelancerIds.length > 0 ? await db
      .select({
        freelancerId: freelancerSkills.freelancerId,
        skillName: skills.name,
        skillCategory: skills.category,
      })
      .from(freelancerSkills)
      .innerJoin(skills, eq(freelancerSkills.skillId, skills.id))
      .where(inArray(freelancerSkills.freelancerId, freelancerIds)) : [];
    
    // Group skills by freelancer ID
    const skillsByFreelancer = new Map<number, { name: string; category: string | null }[]>();
    for (const skill of allSkillsData) {
      if (!skillsByFreelancer.has(skill.freelancerId)) {
        skillsByFreelancer.set(skill.freelancerId, []);
      }
      skillsByFreelancer.get(skill.freelancerId)!.push({ name: skill.skillName, category: skill.skillCategory });
    }
    
    // Filter results based on search term across all fields
    results = results.filter((r) => {
      // Search in user name
      if (r.user.name?.toLowerCase().includes(searchTerm)) return true;
      
      // Search in profile title
      if (r.profile.title?.toLowerCase().includes(searchTerm)) return true;
      
      // Search in introduction/bio
      if (r.profile.introduction?.toLowerCase().includes(searchTerm)) return true;
      
      // Search in experience
      if (r.profile.experience?.toLowerCase().includes(searchTerm)) return true;
      
      // Search in location
      if (r.profile.location?.toLowerCase().includes(searchTerm)) return true;
      
      // Search in portfolio URL
      if (r.profile.portfolioUrl?.toLowerCase().includes(searchTerm)) return true;
      
      // Search in preferred job categories
      const categories = r.profile.preferredJobCategories as string[] | null;
      if (categories && categories.some(cat => cat.toLowerCase().includes(searchTerm))) return true;
      
      // Search in skills (name and category)
      const freelancerSkillsList = skillsByFreelancer.get(r.profile.id) || [];
      if (freelancerSkillsList.some(skill => 
        skill.name.toLowerCase().includes(searchTerm) || 
        skill.category?.toLowerCase().includes(searchTerm)
      )) return true;
      
      return false;
    });
  }

  // If filtering by skills, filter in memory
  if (filters?.skillIds && filters.skillIds.length > 0) {
    const freelancerIds = results.map((r) => r.profile.id);
    if (freelancerIds.length === 0) return [];
    
    const skillMatches = await db
      .select()
      .from(freelancerSkills)
      .where(and(inArray(freelancerSkills.freelancerId, freelancerIds), inArray(freelancerSkills.skillId, filters.skillIds)));

    const matchingFreelancerIds = new Set(skillMatches.map((s) => s.freelancerId));
    return results.filter((r) => matchingFreelancerIds.has(r.profile.id));
  }

  return results;
}

// ==================== SKILLS QUERIES ====================

export async function createSkill(skill: InsertSkill) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(skills).values(skill);
  return result[0].insertId;
}

export async function getOrCreateSkill(name: string, category?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await db
    .select()
    .from(skills)
    .where(eq(skills.name, name.toLowerCase()))
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  const result = await db.insert(skills).values({ name: name.toLowerCase(), category });
  return { id: result[0].insertId, name: name.toLowerCase(), category, createdAt: new Date() };
}

export async function getAllSkills() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(skills).orderBy(skills.name);
}

export async function getSkillsByIds(ids: number[]) {
  const db = await getDb();
  if (!db) return [];
  if (ids.length === 0) return [];
  return db.select().from(skills).where(inArray(skills.id, ids));
}

// ==================== FREELANCER SKILLS QUERIES ====================

export async function addFreelancerSkill(freelancerId: number, skillId: number, proficiencyLevel?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(freelancerSkills).values({
    freelancerId,
    skillId,
    proficiencyLevel: proficiencyLevel as any,
  });
}

export async function removeFreelancerSkill(freelancerId: number, skillId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(freelancerSkills).where(and(eq(freelancerSkills.freelancerId, freelancerId), eq(freelancerSkills.skillId, skillId)));
}

export async function getFreelancerSkills(freelancerId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      skill: skills,
      proficiencyLevel: freelancerSkills.proficiencyLevel,
    })
    .from(freelancerSkills)
    .innerJoin(skills, eq(freelancerSkills.skillId, skills.id))
    .where(eq(freelancerSkills.freelancerId, freelancerId));
}

export async function setFreelancerSkills(freelancerId: number, skillData: { skillId: number; proficiencyLevel?: string }[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Delete existing skills
  await db.delete(freelancerSkills).where(eq(freelancerSkills.freelancerId, freelancerId));

  // Add new skills
  if (skillData.length > 0) {
    await db.insert(freelancerSkills).values(
      skillData.map((s) => ({
        freelancerId,
        skillId: s.skillId,
        proficiencyLevel: (s.proficiencyLevel || "intermediate") as any,
      }))
    );
  }
}

// ==================== JOB QUERIES ====================

export async function createJob(job: InsertJob) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(jobs).values(job);
  return result[0].insertId;
}

export async function updateJob(jobId: number, job: Partial<InsertJob>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(jobs).set(job).where(eq(jobs.id, jobId));
}

export async function getJobById(jobId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(jobs).where(eq(jobs.id, jobId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getJobWithClient(jobId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select({
      job: jobs,
      client: users,
    })
    .from(jobs)
    .innerJoin(users, eq(jobs.clientId, users.id))
    .where(eq(jobs.id, jobId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Currency exchange rates to HKD (approximate rates for sorting purposes)
const CURRENCY_TO_HKD: Record<string, number> = {
  'HKD': 1,
  'USD': 7.8,
  'EUR': 8.5,
  'GBP': 9.9,
  'CNY': 1.08,
  'JPY': 0.052,
  'SGD': 5.8,
  'AUD': 5.1,
  'CAD': 5.7,
  'TWD': 0.24,
  'KRW': 0.0058,
  'MYR': 1.75,
  'THB': 0.22,
  'PHP': 0.14,
  'INR': 0.093,
};

// Helper function to convert budget to HKD for comparison
function convertToHKD(amount: string | null | undefined, currency: string | null | undefined): number {
  if (!amount) return 0;
  const numAmount = parseFloat(amount);
  if (isNaN(numAmount)) return 0;
  const rate = CURRENCY_TO_HKD[currency || 'HKD'] || 1;
  return numAmount * rate;
}

export async function getAllJobs(filters?: { 
  status?: string; 
  clientId?: number; 
  search?: string;
  category?: string;
  location?: string;
  locationType?: string;
  currency?: string;
  sortBy?: 'date_desc' | 'date_asc' | 'budget_desc' | 'budget_asc';
}) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [];

  if (filters?.status) {
    conditions.push(eq(jobs.status, filters.status as any));
  }

  if (filters?.clientId) {
    conditions.push(eq(jobs.clientId, filters.clientId));
  }

  if (filters?.search) {
    conditions.push(or(like(jobs.title, `%${filters.search}%`), like(jobs.description, `%${filters.search}%`)));
  }

  if (filters?.category) {
    conditions.push(eq(jobs.category, filters.category));
  }

  if (filters?.location) {
    conditions.push(like(jobs.location, `%${filters.location}%`));
  }

  if (filters?.locationType) {
    conditions.push(eq(jobs.locationType, filters.locationType as any));
  }

  if (filters?.currency) {
    conditions.push(eq(jobs.currency, filters.currency));
  }

  // Get applicant counts for all jobs
  const applicantCounts = await db
    .select({
      jobId: applications.jobId,
      count: count(applications.id),
    })
    .from(applications)
    .groupBy(applications.jobId);
  
  const applicantCountMap = new Map(applicantCounts.map(ac => [ac.jobId, ac.count]));

  let query = db
    .select({
      job: jobs,
      client: users,
    })
    .from(jobs)
    .innerJoin(users, eq(jobs.clientId, users.id));

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  // Apply sorting
  const sortBy = filters?.sortBy || 'date_desc';
  
  // Helper function to add applicant count to results
  const addApplicantCounts = (results: { job: typeof jobs.$inferSelect; client: typeof users.$inferSelect }[]) => {
    return results.map(r => ({
      ...r,
      applicantCount: applicantCountMap.get(r.job.id) || 0,
    }));
  };
  
  // For budget sorting, we need to fetch all results and sort in memory
  // because we need to convert currencies for proper comparison
  if (sortBy === 'budget_desc' || sortBy === 'budget_asc') {
    const results = await query.orderBy(desc(jobs.createdAt));
    
    const sorted = results.sort((a, b) => {
      const aHKD = convertToHKD(a.job.budgetMax || a.job.budgetMin, a.job.currency);
      const bHKD = convertToHKD(b.job.budgetMax || b.job.budgetMin, b.job.currency);
      
      if (sortBy === 'budget_desc') {
        return bHKD - aHKD;
      } else {
        return aHKD - bHKD;
      }
    });
    return addApplicantCounts(sorted);
  }
  
  // For date sorting, use database ordering
  let results;
  switch (sortBy) {
    case 'date_asc':
      results = await query.orderBy(asc(jobs.createdAt));
      break;
    case 'date_desc':
    default:
      results = await query.orderBy(desc(jobs.createdAt));
      break;
  }
  return addApplicantCounts(results);
}

export async function getClientJobs(clientId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(jobs).where(eq(jobs.clientId, clientId)).orderBy(desc(jobs.createdAt));
}

export async function deleteJob(jobId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(jobSkills).where(eq(jobSkills.jobId, jobId));
  await db.delete(applications).where(eq(applications.jobId, jobId));
  await db.delete(jobs).where(eq(jobs.id, jobId));
}

// ==================== JOB SKILLS QUERIES ====================

export async function setJobSkills(jobId: number, skillData: { skillId: number; importance?: string }[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Delete existing skills
  await db.delete(jobSkills).where(eq(jobSkills.jobId, jobId));

  // Add new skills
  if (skillData.length > 0) {
    await db.insert(jobSkills).values(
      skillData.map((s) => ({
        jobId,
        skillId: s.skillId,
        importance: (s.importance || "required") as any,
      }))
    );
  }
}

export async function getJobSkills(jobId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      skill: skills,
      importance: jobSkills.importance,
    })
    .from(jobSkills)
    .innerJoin(skills, eq(jobSkills.skillId, skills.id))
    .where(eq(jobSkills.jobId, jobId));
}

// ==================== APPLICATION QUERIES ====================

export async function createApplication(application: InsertApplication) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(applications).values(application);
  return result[0].insertId;
}

export async function updateApplication(applicationId: number, data: Partial<InsertApplication>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(applications).set(data).where(eq(applications.id, applicationId));
}

export async function getApplicationById(applicationId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(applications).where(eq(applications.id, applicationId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getApplicationsForJob(jobId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      application: applications,
      freelancer: freelancerProfiles,
      user: users,
    })
    .from(applications)
    .innerJoin(freelancerProfiles, eq(applications.freelancerId, freelancerProfiles.id))
    .innerJoin(users, eq(freelancerProfiles.userId, users.id))
    .where(eq(applications.jobId, jobId))
    .orderBy(desc(applications.matchScore), desc(applications.createdAt));
}

export async function getFreelancerApplications(freelancerId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      application: applications,
      job: jobs,
      client: users,
    })
    .from(applications)
    .innerJoin(jobs, eq(applications.jobId, jobs.id))
    .innerJoin(users, eq(jobs.clientId, users.id))
    .where(eq(applications.freelancerId, freelancerId))
    .orderBy(desc(applications.createdAt));
}

export async function hasApplied(jobId: number, freelancerId: number) {
  const db = await getDb();
  if (!db) return false;
  const result = await db
    .select()
    .from(applications)
    .where(and(eq(applications.jobId, jobId), eq(applications.freelancerId, freelancerId)))
    .limit(1);
  return result.length > 0;
}

export async function getApplicationByJobAndFreelancer(jobId: number, freelancerId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(applications)
    .where(and(eq(applications.jobId, jobId), eq(applications.freelancerId, freelancerId)))
    .limit(1);
  return result[0] || null;
}

// ==================== MATCHING QUERIES ====================

export async function getMatchedFreelancersForJob(jobId: number) {
  const db = await getDb();
  if (!db) return [];

  // Get job required skills
  const requiredSkills = await getJobSkills(jobId);
  const requiredSkillIds = requiredSkills.map((s) => s.skill.id);

  if (requiredSkillIds.length === 0) {
    // No skills required, return all available freelancers
    return getAllFreelancers({ availability: "available" });
  }

  // Get freelancers with matching skills
  const matchingFreelancerSkills = await db
    .select({
      freelancerId: freelancerSkills.freelancerId,
      skillId: freelancerSkills.skillId,
      proficiencyLevel: freelancerSkills.proficiencyLevel,
    })
    .from(freelancerSkills)
    .where(inArray(freelancerSkills.skillId, requiredSkillIds));

  // Calculate match scores
  const freelancerScores = new Map<number, number>();
  for (const fs of matchingFreelancerSkills) {
    const currentScore = freelancerScores.get(fs.freelancerId) || 0;
    let skillScore = 1;
    switch (fs.proficiencyLevel) {
      case "expert":
        skillScore = 4;
        break;
      case "advanced":
        skillScore = 3;
        break;
      case "intermediate":
        skillScore = 2;
        break;
      case "beginner":
        skillScore = 1;
        break;
    }
    freelancerScores.set(fs.freelancerId, currentScore + skillScore);
  }

  // Get freelancer profiles sorted by score
  const freelancerIds = Array.from(freelancerScores.keys());
  if (freelancerIds.length === 0) return [];

  const profiles = await db
    .select({
      profile: freelancerProfiles,
      user: users,
    })
    .from(freelancerProfiles)
    .innerJoin(users, eq(freelancerProfiles.userId, users.id))
    .where(and(inArray(freelancerProfiles.id, freelancerIds), eq(freelancerProfiles.availability, "available")));

  // Sort by match score
  return profiles
    .map((p) => ({
      ...p,
      matchScore: freelancerScores.get(p.profile.id) || 0,
      matchPercentage: Math.round(((freelancerScores.get(p.profile.id) || 0) / (requiredSkillIds.length * 4)) * 100),
    }))
    .sort((a, b) => b.matchScore - a.matchScore);
}

export async function calculateMatchScore(jobId: number, freelancerId: number) {
  const db = await getDb();
  if (!db) return 0;

  const jobSkillsResult = await getJobSkills(jobId);
  const freelancerSkillsResult = await getFreelancerSkills(freelancerId);

  const jobSkillIds = new Set(jobSkillsResult.map((s) => s.skill.id));
  const freelancerSkillMap = new Map(freelancerSkillsResult.map((s) => [s.skill.id, s.proficiencyLevel]));

  let score = 0;
  let maxScore = jobSkillIds.size * 4;

  for (const skillId of Array.from(jobSkillIds)) {
    if (freelancerSkillMap.has(skillId)) {
      const proficiency = freelancerSkillMap.get(skillId);
      switch (proficiency) {
        case "expert":
          score += 4;
          break;
        case "advanced":
          score += 3;
          break;
        case "intermediate":
          score += 2;
          break;
        case "beginner":
          score += 1;
          break;
      }
    }
  }

  return maxScore > 0 ? Math.round((score / maxScore) * 100) : 100;
}

// ==================== MESSAGING QUERIES ====================

export async function getOrCreateConversation(
  participant1Id: number,
  participant2Id: number,
  jobId?: number,
  applicationId?: number
) {
  const db = await getDb();
  if (!db) return null;

  // Check if conversation already exists between these two users
  const existing = await db
    .select()
    .from(conversations)
    .where(
      or(
        and(
          eq(conversations.participant1Id, participant1Id),
          eq(conversations.participant2Id, participant2Id)
        ),
        and(
          eq(conversations.participant1Id, participant2Id),
          eq(conversations.participant2Id, participant1Id)
        )
      )
    )
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  // Create new conversation
  const result = await db.insert(conversations).values({
    participant1Id,
    participant2Id,
    jobId,
    applicationId,
  });

  const newConversation = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, Number(result[0].insertId)))
    .limit(1);

  return newConversation[0] || null;
}

export async function getUserConversations(userId: number) {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .select()
    .from(conversations)
    .where(
      or(
        eq(conversations.participant1Id, userId),
        eq(conversations.participant2Id, userId)
      )
    )
    .orderBy(desc(conversations.lastMessageAt));

  return result;
}

export async function getConversationById(conversationId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, conversationId))
    .limit(1);

  return result[0] || null;
}

export async function getConversationMessages(conversationId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(desc(messages.createdAt))
    .limit(limit);

  return result.reverse(); // Return in chronological order
}

export async function getNewMessages(
  conversationId: number,
  sinceTimestamp: Date,
  excludeUserId?: number
) {
  const db = await getDb();
  if (!db) return [];

  let query = db
    .select()
    .from(messages)
    .where(
      and(
        eq(messages.conversationId, conversationId),
        gt(messages.createdAt, sinceTimestamp)
      )
    )
    .orderBy(messages.createdAt);

  const result = await query;
  
  // Optionally filter out messages from the current user
  if (excludeUserId) {
    return result.filter(msg => msg.senderId !== excludeUserId);
  }
  
  return result;
}

export async function sendMessage(
  conversationId: number,
  senderId: number,
  content: string
) {
  const db = await getDb();
  if (!db) return null;

  // Insert the message
  const result = await db.insert(messages).values({
    conversationId,
    senderId,
    content,
  });

  // Update conversation with last message preview
  const preview = content.length > 200 ? content.substring(0, 197) + "..." : content;
  await db
    .update(conversations)
    .set({
      lastMessagePreview: preview,
      lastMessageAt: new Date(),
    })
    .where(eq(conversations.id, conversationId));

  const newMessage = await db
    .select()
    .from(messages)
    .where(eq(messages.id, Number(result[0].insertId)))
    .limit(1);

  return newMessage[0] || null;
}

export async function markMessagesAsRead(conversationId: number, userId: number) {
  const db = await getDb();
  if (!db) return;

  // Mark all messages in this conversation as read where the user is NOT the sender
  // Also set readAt timestamp for read receipts
  await db
    .update(messages)
    .set({ 
      isRead: 1,
      readAt: new Date()
    })
    .where(
      and(
        eq(messages.conversationId, conversationId),
        sql`${messages.senderId} != ${userId}`,
        eq(messages.isRead, 0) // Only update unread messages
      )
    );
}

export async function getUnreadMessageCount(userId: number) {
  const db = await getDb();
  if (!db) return 0;

  // Get all conversations where user is a participant
  const userConversations = await getUserConversations(userId);
  const conversationIds = userConversations.map((c) => c.id);

  if (conversationIds.length === 0) return 0;

  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(messages)
    .where(
      and(
        inArray(messages.conversationId, conversationIds),
        eq(messages.isRead, 0),
        sql`${messages.senderId} != ${userId}`
      )
    );

  return result[0]?.count || 0;
}


// ==================== TYPING STATUS QUERIES ====================

const TYPING_TIMEOUT_MS = 3000; // Consider user stopped typing after 3 seconds

export async function updateTypingStatus(conversationId: number, userId: number) {
  const db = await getDb();
  if (!db) return;

  // Check if typing status exists
  const existing = await db
    .select()
    .from(typingStatus)
    .where(
      and(
        eq(typingStatus.conversationId, conversationId),
        eq(typingStatus.userId, userId)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    // Update existing record
    await db
      .update(typingStatus)
      .set({ lastTypingAt: new Date() })
      .where(eq(typingStatus.id, existing[0].id));
  } else {
    // Insert new record
    await db.insert(typingStatus).values({
      conversationId,
      userId,
      lastTypingAt: new Date(),
    });
  }
}

export async function clearTypingStatus(conversationId: number, userId: number) {
  const db = await getDb();
  if (!db) return;

  await db
    .delete(typingStatus)
    .where(
      and(
        eq(typingStatus.conversationId, conversationId),
        eq(typingStatus.userId, userId)
      )
    );
}

export async function getTypingUsers(conversationId: number, currentUserId: number) {
  const db = await getDb();
  if (!db) return [];

  const cutoffTime = new Date(Date.now() - TYPING_TIMEOUT_MS);

  // Get typing users (excluding current user) who typed within the timeout window
  const typingUsers = await db
    .select({
      id: typingStatus.id,
      conversationId: typingStatus.conversationId,
      userId: typingStatus.userId,
      lastTypingAt: typingStatus.lastTypingAt,
      userName: users.name,
    })
    .from(typingStatus)
    .innerJoin(users, eq(typingStatus.userId, users.id))
    .where(
      and(
        eq(typingStatus.conversationId, conversationId),
        sql`${typingStatus.userId} != ${currentUserId}`,
        sql`${typingStatus.lastTypingAt} > ${cutoffTime}`
      )
    );

  return typingUsers;
}

export async function cleanupStaleTypingStatus() {
  const db = await getDb();
  if (!db) return;

  const cutoffTime = new Date(Date.now() - TYPING_TIMEOUT_MS * 2);

  // Delete typing statuses older than 2x the timeout
  await db
    .delete(typingStatus)
    .where(sql`${typingStatus.lastTypingAt} < ${cutoffTime}`);
}


// ==================== JOB RECOMMENDATIONS QUERIES ====================

export async function createJobRecommendation(recommendation: InsertJobRecommendation) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Check if recommendation already exists
  const existing = await db
    .select()
    .from(jobRecommendations)
    .where(
      and(
        eq(jobRecommendations.freelancerId, recommendation.freelancerId),
        eq(jobRecommendations.jobId, recommendation.jobId)
      )
    )
    .limit(1);
  
  if (existing.length > 0) {
    return existing[0];
  }
  
  const result = await db.insert(jobRecommendations).values(recommendation);
  const newRec = await db
    .select()
    .from(jobRecommendations)
    .where(eq(jobRecommendations.id, Number(result[0].insertId)))
    .limit(1);
  return newRec[0];
}

export async function createJobRecommendationsBatch(recommendations: InsertJobRecommendation[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (recommendations.length === 0) return [];
  
  await db.insert(jobRecommendations).values(recommendations);
  return recommendations;
}

export async function getFreelancerRecommendations(freelancerId: number, limit = 20) {
  const db = await getDb();
  if (!db) return [];
  
  return db
    .select({
      recommendation: jobRecommendations,
      job: jobs,
      client: users,
    })
    .from(jobRecommendations)
    .innerJoin(jobs, eq(jobRecommendations.jobId, jobs.id))
    .innerJoin(users, eq(jobs.clientId, users.id))
    .where(
      and(
        eq(jobRecommendations.freelancerId, freelancerId),
        eq(jobs.status, "open")
      )
    )
    .orderBy(desc(jobRecommendations.matchScore), desc(jobRecommendations.createdAt))
    .limit(limit);
}

export async function markRecommendationViewed(recommendationId: number) {
  const db = await getDb();
  if (!db) return;
  await db
    .update(jobRecommendations)
    .set({ isViewed: 1 })
    .where(eq(jobRecommendations.id, recommendationId));
}

export async function markRecommendationClicked(recommendationId: number) {
  const db = await getDb();
  if (!db) return;
  await db
    .update(jobRecommendations)
    .set({ isClicked: 1 })
    .where(eq(jobRecommendations.id, recommendationId));
}

export async function markRecommendationApplied(freelancerId: number, jobId: number) {
  const db = await getDb();
  if (!db) return;
  await db
    .update(jobRecommendations)
    .set({ isApplied: 1 })
    .where(
      and(
        eq(jobRecommendations.freelancerId, freelancerId),
        eq(jobRecommendations.jobId, jobId)
      )
    );
}

export async function markRecommendationsEmailSent(recommendationIds: number[]) {
  const db = await getDb();
  if (!db) return;
  if (recommendationIds.length === 0) return;
  await db
    .update(jobRecommendations)
    .set({ emailSent: 1 })
    .where(inArray(jobRecommendations.id, recommendationIds));
}

export async function getUnsentRecommendations(freelancerId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db
    .select({
      recommendation: jobRecommendations,
      job: jobs,
    })
    .from(jobRecommendations)
    .innerJoin(jobs, eq(jobRecommendations.jobId, jobs.id))
    .where(
      and(
        eq(jobRecommendations.freelancerId, freelancerId),
        eq(jobRecommendations.emailSent, 0),
        eq(jobs.status, "open")
      )
    )
    .orderBy(desc(jobRecommendations.matchScore));
}

// ==================== NOTIFICATION PREFERENCES QUERIES ====================

export async function getNotificationPreferences(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db
    .select()
    .from(notificationPreferences)
    .where(eq(notificationPreferences.userId, userId))
    .limit(1);
  
  return result[0] || null;
}

export async function upsertNotificationPreferences(userId: number, prefs: Record<string, any>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getNotificationPreferences(userId);
  
  // Filter out any legacy fields that don't exist in the new schema
  const validFields = [
    'jobRecommendations', 'savedJobAlerts', 'savedJobExpiring', 
    'applicationUpdates', 'messageNotifications',
    'inAppEnabled', 'emailEnabled',
    'minMatchScore', 'alertFrequency', 'preferredCategories', 
    'preferredLocationTypes', 'minBudget', 'budgetCurrency',
    'quietHoursEnabled', 'quietHoursStart', 'quietHoursEnd'
  ];
  
  const filteredPrefs: Record<string, any> = {};
  for (const key of validFields) {
    if (key in prefs) {
      filteredPrefs[key] = prefs[key];
    }
  }
  
  if (existing) {
    await db
      .update(notificationPreferences)
      .set(filteredPrefs)
      .where(eq(notificationPreferences.userId, userId));
    return { ...existing, ...filteredPrefs };
  } else {
    const result = await db.insert(notificationPreferences).values({
      userId,
      ...filteredPrefs,
    } as InsertNotificationPreference);
    const newPrefs = await db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.id, Number(result[0].insertId)))
      .limit(1);
    return newPrefs[0];
  }
}

export async function getFreelancersForJobMatching(jobId: number) {
  const db = await getDb();
  if (!db) return [];
  
  // Get the job details
  const jobResult = await db.select().from(jobs).where(eq(jobs.id, jobId)).limit(1);
  if (jobResult.length === 0) return [];
  const job = jobResult[0];
  
  // Get job required skills
  const jobSkillsResult = await db
    .select({ skillId: jobSkills.skillId })
    .from(jobSkills)
    .where(eq(jobSkills.jobId, jobId));
  const jobSkillIds = jobSkillsResult.map(s => s.skillId);
  
  // Get all freelancers with their profiles and notification preferences
  const freelancers = await db
    .select({
      user: users,
      profile: freelancerProfiles,
      prefs: notificationPreferences,
    })
    .from(users)
    .innerJoin(freelancerProfiles, eq(users.id, freelancerProfiles.userId))
    .leftJoin(notificationPreferences, eq(users.id, notificationPreferences.userId))
    .where(eq(users.userType, "freelancer"));
  
  // Get freelancer skills for all freelancers
  const freelancerIds = freelancers.map(f => f.profile.id);
  if (freelancerIds.length === 0) return [];
  
  const allFreelancerSkills = await db
    .select()
    .from(freelancerSkills)
    .where(inArray(freelancerSkills.freelancerId, freelancerIds));
  
  // Group skills by freelancer
  const skillsByFreelancer = new Map<number, typeof allFreelancerSkills>();
  for (const fs of allFreelancerSkills) {
    if (!skillsByFreelancer.has(fs.freelancerId)) {
      skillsByFreelancer.set(fs.freelancerId, []);
    }
    skillsByFreelancer.get(fs.freelancerId)!.push(fs);
  }
  
  // Calculate match scores and filter
  const matchedFreelancers = [];
  
  for (const freelancer of freelancers) {
    // Check if job recommendations are enabled (default to true if no prefs)
    const jobAlertsEnabled = freelancer.prefs?.jobRecommendations !== 0;
    if (!jobAlertsEnabled) continue;
    
    // Check category preferences
    const preferredCategories = freelancer.prefs?.preferredCategories || freelancer.profile.preferredJobCategories;
    if (preferredCategories && preferredCategories.length > 0) {
      if (!preferredCategories.includes(job.category)) continue;
    }
    
    // Check location type preferences
    const preferredLocationTypes = freelancer.prefs?.preferredLocationTypes;
    if (preferredLocationTypes && preferredLocationTypes.length > 0 && job.locationType) {
      if (!preferredLocationTypes.includes(job.locationType)) continue;
    }
    
    // Calculate skill match score
    const freelancerSkillsList = skillsByFreelancer.get(freelancer.profile.id) || [];
    const freelancerSkillIds = new Set(freelancerSkillsList.map(s => s.skillId));
    
    let matchScore = 0;
    const matchReasons: string[] = [];
    
    // Skill matching (up to 60 points)
    if (jobSkillIds.length > 0) {
      let skillPoints = 0;
      const matchedSkills: string[] = [];
      
      for (const skillId of jobSkillIds) {
        if (freelancerSkillIds.has(skillId)) {
          const fs = freelancerSkillsList.find(s => s.skillId === skillId);
          let points = 10;
          switch (fs?.proficiencyLevel) {
            case "expert": points = 15; break;
            case "advanced": points = 12; break;
            case "intermediate": points = 10; break;
            case "beginner": points = 7; break;
          }
          skillPoints += points;
          matchedSkills.push(`Skill match (${fs?.proficiencyLevel})`);
        }
      }
      
      matchScore += Math.min(60, skillPoints);
      if (matchedSkills.length > 0) {
        matchReasons.push(`${matchedSkills.length}/${jobSkillIds.length} required skills matched`);
      }
    } else {
      // No skills required, give base points
      matchScore += 30;
    }
    
    // Category match (up to 20 points)
    if (preferredCategories && preferredCategories.includes(job.category)) {
      matchScore += 20;
      matchReasons.push("Preferred job category");
    }
    
    // Location type match (up to 10 points)
    if (preferredLocationTypes && job.locationType && preferredLocationTypes.includes(job.locationType)) {
      matchScore += 10;
      matchReasons.push(`Preferred work type: ${job.locationType}`);
    }
    
    // Experience bonus (up to 10 points)
    if (freelancer.profile.experience) {
      matchScore += 10;
      matchReasons.push("Has relevant experience");
    }
    
    // Check minimum match score preference
    const minMatchScore = freelancer.prefs?.minMatchScore || 60;
    if (matchScore < minMatchScore) continue;
    
    matchedFreelancers.push({
      user: freelancer.user,
      profile: freelancer.profile,
      prefs: freelancer.prefs,
      matchScore,
      matchReasons,
    });
  }
  
  // Sort by match score descending
  return matchedFreelancers.sort((a, b) => b.matchScore - a.matchScore);
}


// ==================== SAVED JOBS QUERIES ====================

export async function saveJob(userId: number, jobId: number, note?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Check if already saved
  const existing = await db
    .select()
    .from(savedJobs)
    .where(
      and(
        eq(savedJobs.userId, userId),
        eq(savedJobs.jobId, jobId)
      )
    )
    .limit(1);
  
  if (existing.length > 0) {
    // Update note if provided
    if (note !== undefined) {
      await db
        .update(savedJobs)
        .set({ note })
        .where(eq(savedJobs.id, existing[0].id));
      return { ...existing[0], note };
    }
    return existing[0];
  }
  
  const result = await db.insert(savedJobs).values({
    userId,
    jobId,
    note,
  });
  
  const newSaved = await db
    .select()
    .from(savedJobs)
    .where(eq(savedJobs.id, Number(result[0].insertId)))
    .limit(1);
  return newSaved[0];
}

export async function unsaveJob(userId: number, jobId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .delete(savedJobs)
    .where(
      and(
        eq(savedJobs.userId, userId),
        eq(savedJobs.jobId, jobId)
      )
    );
}

export async function getSavedJobs(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db
    .select({
      savedJob: savedJobs,
      job: jobs,
      client: users,
    })
    .from(savedJobs)
    .innerJoin(jobs, eq(savedJobs.jobId, jobs.id))
    .innerJoin(users, eq(jobs.clientId, users.id))
    .where(eq(savedJobs.userId, userId))
    .orderBy(desc(savedJobs.createdAt));
}

export async function isJobSaved(userId: number, jobId: number) {
  const db = await getDb();
  if (!db) return false;
  
  const result = await db
    .select()
    .from(savedJobs)
    .where(
      and(
        eq(savedJobs.userId, userId),
        eq(savedJobs.jobId, jobId)
      )
    )
    .limit(1);
  
  return result.length > 0;
}

export async function getSavedJobIds(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select({ jobId: savedJobs.jobId })
    .from(savedJobs)
    .where(eq(savedJobs.userId, userId));
  
  return result.map(r => r.jobId);
}


// ==================== NOTIFICATIONS QUERIES ====================

export async function createNotification(notification: InsertNotification) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(notifications).values(notification);
  const newNotification = await db
    .select()
    .from(notifications)
    .where(eq(notifications.id, Number(result[0].insertId)))
    .limit(1);
  return newNotification[0];
}

export async function createNotificationsBatch(notificationsList: InsertNotification[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (notificationsList.length === 0) return [];
  
  await db.insert(notifications).values(notificationsList);
  return notificationsList;
}

export async function getUserNotifications(userId: number, limit = 50, includeRead = false) {
  const db = await getDb();
  if (!db) return [];
  
  const conditions = [eq(notifications.userId, userId)];
  if (!includeRead) {
    conditions.push(eq(notifications.isRead, 0));
  }
  
  return db
    .select()
    .from(notifications)
    .where(and(...conditions))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

export async function getUnreadNotificationCount(userId: number) {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(notifications)
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, 0)));
  
  return result[0]?.count || 0;
}

export async function markNotificationAsRead(notificationId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(notifications)
    .set({ isRead: 1 })
    .where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)));
}

export async function markAllNotificationsAsRead(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(notifications)
    .set({ isRead: 1 })
    .where(eq(notifications.userId, userId));
}

export async function deleteNotification(notificationId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .delete(notifications)
    .where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)));
}

// ==================== SAVED JOB NOTIFICATIONS TRACKING ====================

export async function recordSavedJobNotification(savedJobId: number, notificationType: "expiring_soon" | "closed" | "filled") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Check if already notified
  const existing = await db
    .select()
    .from(savedJobNotifications)
    .where(
      and(
        eq(savedJobNotifications.savedJobId, savedJobId),
        eq(savedJobNotifications.notificationType, notificationType)
      )
    )
    .limit(1);
  
  if (existing.length > 0) return existing[0];
  
  const result = await db.insert(savedJobNotifications).values({
    savedJobId,
    notificationType,
  });
  
  const newRecord = await db
    .select()
    .from(savedJobNotifications)
    .where(eq(savedJobNotifications.id, Number(result[0].insertId)))
    .limit(1);
  return newRecord[0];
}

export async function hasBeenNotified(savedJobId: number, notificationType: "expiring_soon" | "closed" | "filled") {
  const db = await getDb();
  if (!db) return false;
  
  const result = await db
    .select()
    .from(savedJobNotifications)
    .where(
      and(
        eq(savedJobNotifications.savedJobId, savedJobId),
        eq(savedJobNotifications.notificationType, notificationType)
      )
    )
    .limit(1);
  
  return result.length > 0;
}

// ==================== SAVED JOBS STATUS CHECK ====================

export async function getSavedJobsWithStatusChanges() {
  const db = await getDb();
  if (!db) return { closedJobs: [], expiringJobs: [] };
  
  // Get all saved jobs with their job details
  const allSavedJobs = await db
    .select({
      savedJob: savedJobs,
      job: jobs,
      user: users,
    })
    .from(savedJobs)
    .innerJoin(jobs, eq(savedJobs.jobId, jobs.id))
    .innerJoin(users, eq(savedJobs.userId, users.id));
  
  // Get all existing notifications to filter out already notified
  const existingNotifications = await db
    .select()
    .from(savedJobNotifications);
  
  const notifiedSet = new Set(
    existingNotifications.map(n => `${n.savedJobId}-${n.notificationType}`)
  );
  
  // Find closed/filled jobs that haven't been notified
  const closedJobs = allSavedJobs.filter(({ savedJob, job }) => {
    const isClosed = job.status === "closed" || job.status === "completed" || job.status === "cancelled";
    const notNotified = !notifiedSet.has(`${savedJob.id}-closed`);
    return isClosed && notNotified;
  });
  
  // Find jobs expiring within 3 days that haven't been notified
  const now = new Date();
  const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
  
  const expiringJobs = allSavedJobs.filter(({ savedJob, job }) => {
    if (!job.deadline || job.status !== "open") return false;
    const deadline = new Date(job.deadline);
    const isExpiringSoon = deadline > now && deadline <= threeDaysFromNow;
    const notNotified = !notifiedSet.has(`${savedJob.id}-expiring_soon`);
    return isExpiringSoon && notNotified;
  });
  
  return { closedJobs, expiringJobs };
}

export async function updateNotificationPreferencesWithSavedJobAlerts(
  userId: number,
  savedJobAlertsValue: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await db
    .select()
    .from(notificationPreferences)
    .where(eq(notificationPreferences.userId, userId))
    .limit(1);
  
  if (existing.length > 0) {
    await db
      .update(notificationPreferences)
      .set({ savedJobAlerts: savedJobAlertsValue })
      .where(eq(notificationPreferences.userId, userId));
  } else {
    await db.insert(notificationPreferences).values({
      userId,
      savedJobAlerts: savedJobAlertsValue,
    });
  }
}

// Get read receipts for messages sent by a user in a conversation
export async function getReadReceiptsForConversation(conversationId: number, senderId: number) {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .select({
      messageId: messages.id,
      isRead: messages.isRead,
      readAt: messages.readAt,
    })
    .from(messages)
    .where(
      and(
        eq(messages.conversationId, conversationId),
        eq(messages.senderId, senderId)
      )
    )
    .orderBy(desc(messages.createdAt));

  return result;
}


// ==================== ADMIN QUERIES ====================

export async function getAllUsers(filters?: { 
  search?: string; 
  role?: "user" | "admin"; 
  userType?: "client" | "freelancer";
  page?: number;
  limit?: number;
}) {
  const db = await getDb();
  if (!db) return { users: [], total: 0 };

  const page = filters?.page || 1;
  const limit = filters?.limit || 20;
  const offset = (page - 1) * limit;

  const conditions = [];

  if (filters?.role) {
    conditions.push(eq(users.role, filters.role));
  }

  if (filters?.userType) {
    conditions.push(eq(users.userType, filters.userType));
  }

  if (filters?.search) {
    const searchTerm = `%${filters.search}%`;
    conditions.push(
      or(
        like(users.name, searchTerm),
        like(users.email, searchTerm)
      )
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  // Get total count
  const countResult = await db
    .select({ count: count() })
    .from(users)
    .where(whereClause);
  
  const total = countResult[0]?.count || 0;

  // Get paginated results
  let query = db
    .select()
    .from(users)
    .orderBy(desc(users.createdAt))
    .limit(limit)
    .offset(offset);

  if (whereClause) {
    query = query.where(whereClause) as any;
  }

  const result = await query;

  return { users: result, total };
}

export async function updateUserRole(userId: number, role: "user" | "admin") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({ role }).where(eq(users.id, userId));
}

export async function deleteUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Delete related data first (cascade manually)
  // Delete freelancer profile and related data
  const freelancerProfile = await getFreelancerProfileByUserId(userId);
  if (freelancerProfile) {
    await db.delete(freelancerSkills).where(eq(freelancerSkills.freelancerId, freelancerProfile.id));
    await db.delete(applications).where(eq(applications.freelancerId, freelancerProfile.id));
    await db.delete(jobRecommendations).where(eq(jobRecommendations.freelancerId, freelancerProfile.id));
    await db.delete(freelancerProfiles).where(eq(freelancerProfiles.userId, userId));
  }
  
  // Delete jobs posted by this user (as client)
  const userJobs = await getClientJobs(userId);
  for (const job of userJobs) {
    await db.delete(jobSkills).where(eq(jobSkills.jobId, job.id));
    await db.delete(applications).where(eq(applications.jobId, job.id));
    await db.delete(jobs).where(eq(jobs.id, job.id));
  }
  
  // Delete messages and conversations
  await db.delete(messages).where(eq(messages.senderId, userId));
  await db.delete(conversations).where(
    or(
      eq(conversations.participant1Id, userId),
      eq(conversations.participant2Id, userId)
    )
  );
  
  // Delete notifications and preferences
  await db.delete(notifications).where(eq(notifications.userId, userId));
  await db.delete(notificationPreferences).where(eq(notificationPreferences.userId, userId));
  await db.delete(savedJobs).where(eq(savedJobs.userId, userId));
  await db.delete(typingStatus).where(eq(typingStatus.userId, userId));
  
  // Finally delete the user
  await db.delete(users).where(eq(users.id, userId));
}

export async function adminDeleteJob(jobId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Delete related data first
  await db.delete(jobSkills).where(eq(jobSkills.jobId, jobId));
  await db.delete(applications).where(eq(applications.jobId, jobId));
  await db.delete(jobRecommendations).where(eq(jobRecommendations.jobId, jobId));
  await db.delete(savedJobs).where(eq(savedJobs.jobId, jobId));
  
  // Delete the job
  await db.delete(jobs).where(eq(jobs.id, jobId));
}

export async function adminDeleteFreelancerProfile(profileId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Get the profile to find userId
  const profile = await getFreelancerProfileById(profileId);
  if (!profile) throw new Error("Freelancer profile not found");
  
  // Delete related data
  await db.delete(freelancerSkills).where(eq(freelancerSkills.freelancerId, profileId));
  await db.delete(applications).where(eq(applications.freelancerId, profileId));
  await db.delete(jobRecommendations).where(eq(jobRecommendations.freelancerId, profileId));
  
  // Delete the profile
  await db.delete(freelancerProfiles).where(eq(freelancerProfiles.id, profileId));
  
  // Reset user type to null
  await db.update(users).set({ userType: null }).where(eq(users.id, profile.userId));
}

export async function getAllJobsForAdmin(filters?: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}) {
  const db = await getDb();
  if (!db) return { jobs: [], total: 0 };

  const page = filters?.page || 1;
  const limit = filters?.limit || 20;
  const offset = (page - 1) * limit;

  const conditions = [];

  if (filters?.status) {
    conditions.push(eq(jobs.status, filters.status as any));
  }

  if (filters?.search) {
    const searchTerm = `%${filters.search}%`;
    conditions.push(
      or(
        like(jobs.title, searchTerm),
        like(jobs.description, searchTerm)
      )
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  // Get total count
  const countResult = await db
    .select({ count: count() })
    .from(jobs)
    .where(whereClause);
  
  const total = countResult[0]?.count || 0;

  // Get paginated results with client info
  let query = db
    .select({
      job: jobs,
      client: users,
    })
    .from(jobs)
    .innerJoin(users, eq(jobs.clientId, users.id))
    .orderBy(desc(jobs.createdAt))
    .limit(limit)
    .offset(offset);

  if (whereClause) {
    query = query.where(whereClause) as any;
  }

  const result = await query;

  return { jobs: result, total };
}

export async function getAdminStats() {
  const db = await getDb();
  if (!db) return { totalUsers: 0, totalJobs: 0, totalApplications: 0, totalFreelancers: 0, totalClients: 0 };

  const [usersCount, jobsCount, applicationsCount, freelancersCount, clientsCount] = await Promise.all([
    db.select({ count: count() }).from(users),
    db.select({ count: count() }).from(jobs),
    db.select({ count: count() }).from(applications),
    db.select({ count: count() }).from(users).where(eq(users.userType, "freelancer")),
    db.select({ count: count() }).from(users).where(eq(users.userType, "client")),
  ]);

  return {
    totalUsers: usersCount[0]?.count || 0,
    totalJobs: jobsCount[0]?.count || 0,
    totalApplications: applicationsCount[0]?.count || 0,
    totalFreelancers: freelancersCount[0]?.count || 0,
    totalClients: clientsCount[0]?.count || 0,
  };
}


// ==================== ADMIN ANALYTICS QUERIES ====================

export type TimeRange = "daily" | "weekly" | "monthly" | "yearly";

function getDateRangeAndFormat(range: TimeRange): { startDate: Date; dateFormat: string } {
  const now = new Date();
  let startDate: Date;
  let dateFormat: string;

  switch (range) {
    case "daily":
      // Last 30 days
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      dateFormat = "%Y-%m-%d";
      break;
    case "weekly":
      // Last 12 weeks
      startDate = new Date(now.getTime() - 12 * 7 * 24 * 60 * 60 * 1000);
      dateFormat = "%Y-%u"; // Year and week number
      break;
    case "monthly":
      // Last 12 months
      startDate = new Date(now.getFullYear() - 1, now.getMonth(), 1);
      dateFormat = "%Y-%m";
      break;
    case "yearly":
      // Last 5 years
      startDate = new Date(now.getFullYear() - 5, 0, 1);
      dateFormat = "%Y";
      break;
  }

  return { startDate, dateFormat };
}

export async function getJobsAnalytics(range: TimeRange) {
  const db = await getDb();
  if (!db) return { data: [], statusBreakdown: [] };

  const { startDate, dateFormat } = getDateRangeAndFormat(range);

  // Get jobs over time using raw SQL to avoid GROUP BY issues
  const jobsResult = await db.execute(
    sql`SELECT DATE_FORMAT(createdAt, ${dateFormat}) as period, COUNT(*) as count 
        FROM jobs 
        WHERE createdAt >= ${startDate} 
        GROUP BY 1 
        ORDER BY 1`
  );
  const jobsOverTime = (jobsResult[0] as unknown as Array<{ period: string; count: number }>).map(row => ({
    period: row.period,
    count: Number(row.count),
  }));

  // Get job status breakdown
  const statusBreakdown = await db
    .select({
      status: jobs.status,
      count: count(),
    })
    .from(jobs)
    .groupBy(jobs.status);

  return { data: jobsOverTime, statusBreakdown };
}

export async function getUsersAnalytics(range: TimeRange) {
  const db = await getDb();
  if (!db) return { data: [], typeBreakdown: [] };

  const { startDate, dateFormat } = getDateRangeAndFormat(range);

  // Get users over time using raw SQL
  const usersResult = await db.execute(
    sql`SELECT DATE_FORMAT(createdAt, ${dateFormat}) as period, COUNT(*) as count 
        FROM users 
        WHERE createdAt >= ${startDate} 
        GROUP BY 1 
        ORDER BY 1`
  );
  const usersOverTime = (usersResult[0] as unknown as Array<{ period: string; count: number }>).map(row => ({
    period: row.period,
    count: Number(row.count),
  }));

  // Get user type breakdown
  const typeBreakdown = await db
    .select({
      userType: users.userType,
      count: count(),
    })
    .from(users)
    .groupBy(users.userType);

  return { data: usersOverTime, typeBreakdown };
}

export async function getClientsAnalytics(range: TimeRange) {
  const db = await getDb();
  if (!db) return { data: [] };

  const { startDate, dateFormat } = getDateRangeAndFormat(range);

  // Get clients over time using raw SQL
  const clientsResult = await db.execute(
    sql`SELECT DATE_FORMAT(createdAt, ${dateFormat}) as period, COUNT(*) as count 
        FROM users 
        WHERE userType = 'client' AND createdAt >= ${startDate} 
        GROUP BY 1 
        ORDER BY 1`
  );
  const clientsOverTime = (clientsResult[0] as unknown as Array<{ period: string; count: number }>).map(row => ({
    period: row.period,
    count: Number(row.count),
  }));

  return { data: clientsOverTime };
}

export async function getFreelancersAnalytics(range: TimeRange) {
  const db = await getDb();
  if (!db) return { data: [] };

  const { startDate, dateFormat } = getDateRangeAndFormat(range);

  // Get freelancers over time using raw SQL
  const freelancersResult = await db.execute(
    sql`SELECT DATE_FORMAT(createdAt, ${dateFormat}) as period, COUNT(*) as count 
        FROM users 
        WHERE userType = 'freelancer' AND createdAt >= ${startDate} 
        GROUP BY 1 
        ORDER BY 1`
  );
  const freelancersOverTime = (freelancersResult[0] as unknown as Array<{ period: string; count: number }>).map(row => ({
    period: row.period,
    count: Number(row.count),
  }));

  return { data: freelancersOverTime };
}

export async function getApplicationsAnalytics(range: TimeRange) {
  const db = await getDb();
  if (!db) return { data: [], statusBreakdown: [] };

  const { startDate, dateFormat } = getDateRangeAndFormat(range);

  // Get applications over time using raw SQL
  const applicationsResult = await db.execute(
    sql`SELECT DATE_FORMAT(createdAt, ${dateFormat}) as period, COUNT(*) as count 
        FROM applications 
        WHERE createdAt >= ${startDate} 
        GROUP BY 1 
        ORDER BY 1`
  );
  const applicationsOverTime = (applicationsResult[0] as unknown as Array<{ period: string; count: number }>).map(row => ({
    period: row.period,
    count: Number(row.count),
  }));

  // Get application status breakdown
  const statusBreakdown = await db
    .select({
      status: applications.status,
      count: count(),
    })
    .from(applications)
    .groupBy(applications.status);

  return { data: applicationsOverTime, statusBreakdown };
}

export async function getJobStatusOverTime(range: TimeRange) {
  const db = await getDb();
  if (!db) return { data: [] };

  const { startDate, dateFormat } = getDateRangeAndFormat(range);

  // Get jobs by status over time using raw SQL to avoid GROUP BY issues
  const result = await db.execute(
    sql`SELECT DATE_FORMAT(createdAt, ${dateFormat}) as period, status, COUNT(*) as count 
        FROM jobs 
        WHERE createdAt >= ${startDate} 
        GROUP BY 1, 2 
        ORDER BY 1`
  );

  // Parse the result
  const jobsByStatus = (result[0] as unknown as Array<{ period: string; status: string | null; count: number }>).map(row => ({
    period: row.period,
    status: row.status,
    count: Number(row.count),
  }));

  return { data: jobsByStatus };
}


// ============================================
// Contact Messages Functions
// ============================================

export async function createContactMessage(data: {
  userId?: number;
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.insert(contactMessages).values({
    userId: data.userId,
    name: data.name,
    email: data.email,
    subject: data.subject,
    message: data.message,
    status: "new",
  });

  return { id: result[0].insertId };
}

export async function getContactMessages(options: {
  status?: "new" | "read" | "replied" | "closed";
  page?: number;
  limit?: number;
}) {
  const db = await getDb();
  if (!db) return { messages: [], total: 0 };

  const { status, page = 1, limit = 20 } = options;
  const offset = (page - 1) * limit;

  let query = db
    .select({
      id: contactMessages.id,
      userId: contactMessages.userId,
      name: contactMessages.name,
      email: contactMessages.email,
      subject: contactMessages.subject,
      message: contactMessages.message,
      status: contactMessages.status,
      adminReply: contactMessages.adminReply,
      repliedBy: contactMessages.repliedBy,
      repliedAt: contactMessages.repliedAt,
      createdAt: contactMessages.createdAt,
      userName: users.name,
    })
    .from(contactMessages)
    .leftJoin(users, eq(contactMessages.userId, users.id))
    .orderBy(desc(contactMessages.createdAt))
    .limit(limit)
    .offset(offset);

  if (status) {
    query = query.where(eq(contactMessages.status, status)) as typeof query;
  }

  const messages = await query;

  // Get total count
  const countResult = status
    ? await db.select({ count: count() }).from(contactMessages).where(eq(contactMessages.status, status))
    : await db.select({ count: count() }).from(contactMessages);

  return {
    messages,
    total: countResult[0]?.count || 0,
  };
}

export async function getContactMessageById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select({
      id: contactMessages.id,
      userId: contactMessages.userId,
      name: contactMessages.name,
      email: contactMessages.email,
      subject: contactMessages.subject,
      message: contactMessages.message,
      status: contactMessages.status,
      adminReply: contactMessages.adminReply,
      repliedBy: contactMessages.repliedBy,
      repliedAt: contactMessages.repliedAt,
      createdAt: contactMessages.createdAt,
      userName: users.name,
    })
    .from(contactMessages)
    .leftJoin(users, eq(contactMessages.userId, users.id))
    .where(eq(contactMessages.id, id))
    .limit(1);

  return result[0] || null;
}

export async function updateContactMessageStatus(id: number, status: "new" | "read" | "replied" | "closed") {
  const db = await getDb();
  if (!db) return false;

  await db.update(contactMessages).set({ status }).where(eq(contactMessages.id, id));
  return true;
}

export async function replyToContactMessage(id: number, adminId: number, reply: string) {
  const db = await getDb();
  if (!db) return false;

  await db
    .update(contactMessages)
    .set({
      adminReply: reply,
      repliedBy: adminId,
      repliedAt: new Date(),
      status: "replied",
    })
    .where(eq(contactMessages.id, id));

  return true;
}

export async function getContactMessageStats() {
  const db = await getDb();
  if (!db) return { new: 0, read: 0, replied: 0, closed: 0, total: 0 };

  const stats = await db
    .select({
      status: contactMessages.status,
      count: count(),
    })
    .from(contactMessages)
    .groupBy(contactMessages.status);

  const result = { new: 0, read: 0, replied: 0, closed: 0, total: 0 };
  for (const stat of stats) {
    if (stat.status in result) {
      result[stat.status as keyof typeof result] = stat.count;
    }
    result.total += stat.count;
  }

  return result;
}

export async function getUserContactMessages(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(contactMessages)
    .where(eq(contactMessages.userId, userId))
    .orderBy(desc(contactMessages.createdAt));
}
