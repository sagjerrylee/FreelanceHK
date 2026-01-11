import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { notifyOwner } from "./_core/notification";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // User management
  user: router({
    setUserType: protectedProcedure
      .input(z.object({ userType: z.enum(["client", "freelancer"]) }))
      .mutation(async ({ ctx, input }) => {
        await db.updateUserType(ctx.user.id, input.userType);
        return { success: true };
      }),

    switchRole: protectedProcedure
      .input(z.object({ targetRole: z.enum(["client", "freelancer"]) }))
      .mutation(async ({ ctx, input }) => {
        const currentUserType = ctx.user.userType;
        
        // If switching to freelancer, check if profile exists
        if (input.targetRole === "freelancer") {
          const freelancerProfile = await db.getFreelancerProfileByUserId(ctx.user.id);
          if (!freelancerProfile) {
            // Create a basic freelancer profile if it doesn't exist
            await db.createFreelancerProfile({
              userId: ctx.user.id,
              title: null,
              introduction: null,
              experience: null,
              hourlyRate: null,
              location: null,
              availability: "available",
              portfolioUrl: null,
            });
          }
        }
        
        // Update user type
        await db.updateUserType(ctx.user.id, input.targetRole);
        
        return { 
          success: true, 
          previousRole: currentUserType,
          newRole: input.targetRole 
        };
      }),

    getProfile: protectedProcedure.query(async ({ ctx }) => {
      const user = await db.getUserById(ctx.user.id);
      return user;
    }),

    canSwitchToFreelancer: protectedProcedure.query(async ({ ctx }) => {
      // Check if user has a freelancer profile
      const profile = await db.getFreelancerProfileByUserId(ctx.user.id);
      return { hasProfile: !!profile };
    }),
  }),

  // Skills management
  skills: router({
    list: publicProcedure.query(async () => {
      return db.getAllSkills();
    }),

    create: protectedProcedure
      .input(z.object({ name: z.string().min(1), category: z.string().optional() }))
      .mutation(async ({ input }) => {
        const skill = await db.getOrCreateSkill(input.name, input.category);
        return skill;
      }),

    getByIds: publicProcedure
      .input(z.object({ ids: z.array(z.number()) }))
      .query(async ({ input }) => {
        return db.getSkillsByIds(input.ids);
      }),
  }),

  // Freelancer profile management
  freelancer: router({
    createProfile: protectedProcedure
      .input(
        z.object({
          title: z.string().optional(),
          introduction: z.string().optional(),
          experience: z.string().optional(),
          hourlyRate: z.string().optional(),
          location: z.string().optional(),
          availability: z.enum(["available", "busy", "unavailable"]).optional(),
          portfolioUrl: z.string().optional(),
          skills: z
            .array(
              z.object({
                skillId: z.number(),
                proficiencyLevel: z.enum(["beginner", "intermediate", "advanced", "expert"]).optional(),
              })
            )
            .optional(),
          preferredJobCategories: z.array(z.string()).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Check if profile already exists
        const existing = await db.getFreelancerProfileByUserId(ctx.user.id);
        if (existing) {
          throw new TRPCError({ code: "CONFLICT", message: "Profile already exists" });
        }

        // Update user type
        await db.updateUserType(ctx.user.id, "freelancer");

        // Create profile
        const profileId = await db.createFreelancerProfile({
          userId: ctx.user.id,
          title: input.title,
          introduction: input.introduction,
          experience: input.experience,
          hourlyRate: input.hourlyRate,
          location: input.location,
          availability: input.availability,
          portfolioUrl: input.portfolioUrl,
          preferredJobCategories: input.preferredJobCategories,
        });

        // Add skills
        if (input.skills && input.skills.length > 0) {
          await db.setFreelancerSkills(profileId, input.skills);
        }

        // Send email notification to the freelancer
        try {
          const skillNames = input.skills?.length ? `Skills: ${input.skills.length} skill(s) added` : 'No skills added yet';
          await notifyOwner({
            title: `[TO FREELANCER] Freelancer Profile Created: ${input.title || 'New Profile'}`,
            content: `Your freelancer profile has been successfully created on FreelanceHK.\n\nProfile Details:\n- Title: ${input.title || 'Not specified'}\n- Location: ${input.location || 'Not specified'}\n- Hourly Rate: ${input.hourlyRate || 'Not specified'}\n- Availability: ${input.availability || 'Not specified'}\n- ${skillNames}\n\nYou can now start browsing and applying to jobs that match your skills.`,
          });
        } catch (error) {
          console.warn("[Freelancer] Failed to send profile creation notification:", error);
        }

        return { profileId };
      }),

    updateProfile: protectedProcedure
      .input(
        z.object({
          title: z.string().optional(),
          introduction: z.string().optional(),
          experience: z.string().optional(),
          hourlyRate: z.string().optional(),
          location: z.string().optional(),
          availability: z.enum(["available", "busy", "unavailable"]).optional(),
          portfolioUrl: z.string().optional(),
          skills: z
            .array(
              z.object({
                skillId: z.number(),
                proficiencyLevel: z.enum(["beginner", "intermediate", "advanced", "expert"]).optional(),
              })
            )
            .optional(),
          preferredJobCategories: z.array(z.string()).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const profile = await db.getFreelancerProfileByUserId(ctx.user.id);
        if (!profile) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Profile not found" });
        }

        await db.updateFreelancerProfile(ctx.user.id, {
          title: input.title,
          introduction: input.introduction,
          experience: input.experience,
          hourlyRate: input.hourlyRate,
          location: input.location,
          availability: input.availability,
          portfolioUrl: input.portfolioUrl,
          preferredJobCategories: input.preferredJobCategories,
        });

        if (input.skills) {
          await db.setFreelancerSkills(profile.id, input.skills);
        }

        // Send email notification for profile update
        try {
          const updatedFields = [];
          if (input.title) updatedFields.push('Title');
          if (input.introduction) updatedFields.push('Introduction');
          if (input.experience) updatedFields.push('Experience');
          if (input.hourlyRate) updatedFields.push('Hourly Rate');
          if (input.location) updatedFields.push('Location');
          if (input.availability) updatedFields.push('Availability');
          if (input.skills) updatedFields.push('Skills');
          
          await notifyOwner({
            title: `[TO FREELANCER] Freelancer Profile Updated`,
            content: `Your freelancer profile has been successfully updated on FreelanceHK.\n\nUpdated Fields:\n${updatedFields.length > 0 ? updatedFields.map(f => `- ${f}`).join('\n') : '- No changes detected'}\n\nCurrent Profile:\n- Title: ${input.title || profile.title || 'Not specified'}\n- Location: ${input.location || profile.location || 'Not specified'}\n- Availability: ${input.availability || profile.availability || 'Not specified'}\n\nKeep your profile up to date to attract more clients!`,
          });
        } catch (error) {
          console.warn("[Freelancer] Failed to send profile update notification:", error);
        }

        return { success: true };
      }),

    getMyProfile: protectedProcedure.query(async ({ ctx }) => {
      const profile = await db.getFreelancerProfileByUserId(ctx.user.id);
      if (!profile) return null;

      const skills = await db.getFreelancerSkills(profile.id);
      return { ...profile, skills };
    }),

    getProfile: publicProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      const profile = await db.getFreelancerProfileById(input.id);
      if (!profile) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Profile not found" });
      }

      const user = await db.getUserById(profile.userId);
      const skills = await db.getFreelancerSkills(profile.id);
      return { ...profile, user, skills };
    }),

    list: publicProcedure
      .input(
        z
          .object({
            skillIds: z.array(z.number()).optional(),
            availability: z.string().optional(),
            search: z.string().optional(),
          })
          .optional()
      )
      .query(async ({ input }) => {
        const freelancers = await db.getAllFreelancers(input);

        // Get skills for each freelancer
        const result = await Promise.all(
          freelancers.map(async (f) => {
            const skills = await db.getFreelancerSkills(f.profile.id);
            return { ...f, skills };
          })
        );

        return result;
      }),

    getSkills: publicProcedure.input(z.object({ freelancerId: z.number() })).query(async ({ input }) => {
      return db.getFreelancerSkills(input.freelancerId);
    }),

    uploadProfilePicture: protectedProcedure
      .input(
        z.object({
          imageData: z.string(), // Base64 encoded image data
          mimeType: z.string().refine(
            (val) => ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(val),
            { message: 'Invalid image type. Supported: JPEG, PNG, WebP, GIF' }
          ),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const profile = await db.getFreelancerProfileByUserId(ctx.user.id);
        if (!profile) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Freelancer profile not found. Please create a profile first." });
        }

        // Decode base64 image data
        const imageBuffer = Buffer.from(input.imageData, 'base64');
        
        // Validate file size (max 5MB)
        const maxSize = 5 * 1024 * 1024;
        if (imageBuffer.length > maxSize) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Image size must be less than 5MB" });
        }

        // Generate unique filename with random suffix
        const extension = input.mimeType.split('/')[1];
        const randomSuffix = Math.random().toString(36).substring(2, 10);
        const fileKey = `profile-pictures/${ctx.user.id}-${randomSuffix}.${extension}`;

        // Upload to S3
        const { storagePut } = await import('./storage');
        const { url } = await storagePut(fileKey, imageBuffer, input.mimeType);

        // Update profile with new picture URL
        await db.updateFreelancerProfilePicture(ctx.user.id, url);

        return { success: true, url };
      }),

    removeProfilePicture: protectedProcedure.mutation(async ({ ctx }) => {
      const profile = await db.getFreelancerProfileByUserId(ctx.user.id);
      if (!profile) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Freelancer profile not found" });
      }

      await db.updateFreelancerProfilePicture(ctx.user.id, null);
      return { success: true };
    }),
  }),

  // Job management
  job: router({
    create: protectedProcedure
      .input(
        z.object({
          title: z.string().min(1),
          description: z.string().min(1),
          category: z.string().min(1),
          subCategory: z.string().optional(),
          requirements: z.string().optional(),
          budgetMin: z.string().optional(),
          budgetMax: z.string().optional(),
          budgetType: z.enum(["hourly", "fixed"]).optional(),
          currency: z.string().optional(),
          location: z.string().optional(),
          locationType: z.enum(["remote", "onsite", "hybrid"]).optional(),
          timeframeStart: z.date().optional(),
          timeframeEnd: z.date().optional(),
          duration: z.string().optional(),
          deadline: z.string().optional(),
          skills: z
            .array(
              z.object({
                skillId: z.number(),
                importance: z.enum(["required", "preferred", "nice_to_have"]).optional(),
              })
            )
            .optional(),
          requiredSkillCategories: z
            .array(
              z.object({
                categoryId: z.string(),
                skillId: z.string(),
                importance: z.enum(["required", "preferred", "nice-to-have"]).optional(),
              })
            )
            .optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Update user type to client if not set
        if (!ctx.user.userType) {
          await db.updateUserType(ctx.user.id, "client");
        }

        const jobId = await db.createJob({
          clientId: ctx.user.id,
          title: input.title,
          description: input.description,
          category: input.category,
          subCategory: input.subCategory,
          requirements: input.requirements,
          budgetMin: input.budgetMin,
          budgetMax: input.budgetMax,
          budgetType: input.budgetType,
          currency: input.currency || "HKD",
          location: input.location,
          locationType: input.locationType,
          timeframeStart: input.timeframeStart,
          timeframeEnd: input.timeframeEnd,
          duration: input.duration,
          deadline: input.deadline ? new Date(input.deadline) : undefined,
        });

        if (input.skills && input.skills.length > 0) {
          await db.setJobSkills(jobId, input.skills);
        }

        // Send email notification to the client
        try {
          await notifyOwner({
            title: `[TO CLIENT] New Job Posted: ${input.title}`,
            content: `Your job "${input.title}" has been successfully posted on FreelanceHK.\n\nJob Details:\n- Description: ${input.description.substring(0, 200)}${input.description.length > 200 ? '...' : ''}\n- Budget: ${input.budgetMin || 'N/A'} - ${input.budgetMax || 'N/A'} (${input.budgetType || 'fixed'})\n- Location: ${input.location || 'Not specified'} (${input.locationType || 'remote'})\n\nYou can now start receiving applications from qualified freelancers.`,
          });
        } catch (error) {
          console.warn("[Job] Failed to send notification:", error);
        }

        // Generate job recommendations for matching freelancers (async, non-blocking)
        (async () => {
          try {
            const matchedFreelancers = await db.getFreelancersForJobMatching(jobId);
            console.log(`[JobMatching] Found ${matchedFreelancers.length} matching freelancers for job ${jobId}`);
            
            for (const freelancer of matchedFreelancers) {
              try {
                await db.createJobRecommendation({
                  freelancerId: freelancer.profile.id,
                  jobId: jobId,
                  matchScore: freelancer.matchScore,
                  matchReasons: freelancer.matchReasons,
                });
                
                // Send immediate notification if enabled
                if (!freelancer.prefs || freelancer.prefs.alertFrequency === "immediate") {
                  const job = await db.getJobById(jobId);
                  if (job) {
                    await notifyOwner({
title: `[TO FREELANCER] New Job Match: ${job.title}`,
              content: `A new job matching your skills has been posted!\n\n` +
                        `Job: ${job.title}\n` +
                        `Category: ${job.category}\n` +
                        `Match Score: ${freelancer.matchScore}%\n\n` +
                        `Why this matches you:\n${freelancer.matchReasons.map(r => `- ${r}`).join('\n')}\n\n` +
                        `View the job and apply now!`,
                    });
                  }
                }
              } catch (err) {
                console.warn(`[JobMatching] Failed to create recommendation for freelancer ${freelancer.profile.id}:`, err);
              }
            }
          } catch (err) {
            console.warn("[JobMatching] Failed to generate recommendations:", err);
          }
        })();

        return { jobId };
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().min(1).optional(),
          description: z.string().min(1).optional(),
          requirements: z.string().optional(),
          budgetMin: z.string().optional(),
          budgetMax: z.string().optional(),
          budgetType: z.enum(["hourly", "fixed"]).optional(),
          location: z.string().optional(),
          locationType: z.enum(["remote", "onsite", "hybrid"]).optional(),
          timeframeStart: z.date().optional(),
          timeframeEnd: z.date().optional(),
          duration: z.string().optional(),
          status: z.enum(["draft", "open", "closed", "in_progress", "completed", "cancelled"]).optional(),
          skills: z
            .array(
              z.object({
                skillId: z.number(),
                importance: z.enum(["required", "preferred", "nice_to_have"]).optional(),
              })
            )
            .optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const job = await db.getJobById(input.id);
        if (!job) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
        }
        if (job.clientId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }

        const { id, skills, ...updateData } = input;
        await db.updateJob(id, updateData);

        if (skills) {
          await db.setJobSkills(id, skills);
        }

        return { success: true };
      }),

    updateStatus: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["open", "closed", "cancelled"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const job = await db.getJobById(input.id);
        if (!job) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
        }
        if (job.clientId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized to update this job" });
        }

        await db.updateJob(input.id, { status: input.status });
        return { success: true, status: input.status };
      }),

    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      const job = await db.getJobById(input.id);
      if (!job) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
      }
      if (job.clientId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
      }

      await db.deleteJob(input.id);
      return { success: true };
    }),

    get: publicProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      const result = await db.getJobWithClient(input.id);
      if (!result) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
      }

      const skills = await db.getJobSkills(input.id);
      return { ...result, skills };
    }),

    list: publicProcedure
      .input(
        z
          .object({
            status: z.string().optional(),
            search: z.string().optional(),
            category: z.string().optional(),
            location: z.string().optional(),
            locationType: z.enum(["remote", "onsite", "hybrid"]).optional(),
            currency: z.string().optional(),
            sortBy: z.enum(["date_desc", "date_asc", "budget_desc", "budget_asc"]).optional(),
            page: z.number().min(1).optional().default(1),
            limit: z.number().min(1).max(100).optional().default(20),
          })
          .optional()
      )
      .query(async ({ input }) => {
        const page = input?.page || 1;
        const limit = input?.limit || 20;
        
        const jobs = await db.getAllJobs({ 
          status: input?.status || "open", 
          search: input?.search,
          category: input?.category,
          location: input?.location,
          locationType: input?.locationType,
          currency: input?.currency,
          sortBy: input?.sortBy,
        });

        // Get skills for each job
        const allJobs = await Promise.all(
          jobs.map(async (j) => {
            const skills = await db.getJobSkills(j.job.id);
            return { ...j, skills };
          })
        );

        // Calculate pagination
        const total = allJobs.length;
        const totalPages = Math.ceil(total / limit);
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedJobs = allJobs.slice(startIndex, endIndex);

        return {
          jobs: paginatedJobs,
          total,
          page,
          totalPages,
        };
      }),

    myJobs: protectedProcedure.query(async ({ ctx }) => {
      const jobs = await db.getClientJobs(ctx.user.id);

      const result = await Promise.all(
        jobs.map(async (job) => {
          const skills = await db.getJobSkills(job.id);
          const applications = await db.getApplicationsForJob(job.id);
          return { ...job, skills, applicationCount: applications.length };
        })
      );

      return result;
    }),

    getMatchedFreelancers: publicProcedure.input(z.object({ jobId: z.number() })).query(async ({ input }) => {
      return db.getMatchedFreelancersForJob(input.jobId);
    }),

    getSkills: publicProcedure.input(z.object({ jobId: z.number() })).query(async ({ input }) => {
      return db.getJobSkills(input.jobId);
    }),
  }),

  // Application management
  application: router({
    submit: protectedProcedure
      .input(
        z.object({
          jobId: z.number(),
          coverLetter: z.string().max(1000).optional(),
          proposedRate: z.string().optional(),
          proposedRateCurrency: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Check if user is a freelancer
        const profile = await db.getFreelancerProfileByUserId(ctx.user.id);
        if (!profile) {
          throw new TRPCError({ code: "FORBIDDEN", message: "You must be a freelancer to apply" });
        }

        // Check if already applied
        const alreadyApplied = await db.hasApplied(input.jobId, profile.id);
        if (alreadyApplied) {
          throw new TRPCError({ code: "CONFLICT", message: "You have already applied to this job" });
        }

        // Calculate match score
        const matchScore = await db.calculateMatchScore(input.jobId, profile.id);

        const applicationId = await db.createApplication({
          jobId: input.jobId,
          freelancerId: profile.id,
          coverLetter: input.coverLetter,
          proposedRate: input.proposedRate,
          proposedRateCurrency: input.proposedRateCurrency || "HKD",
          matchScore,
        });

        // Get job details for notification
        const job = await db.getJobById(input.jobId);
        if (job) {
          // Send notification to job owner (client)
          const freelancerName = ctx.user.name || "A freelancer";
          const jobApplicationsUrl = `/client/jobs/${input.jobId}/applications`;
          
          await notifyOwner({
            title: `[TO CLIENT] New Application: ${job.title}`,
            content: `${freelancerName} has applied to your job "${job.title}".

Proposed Rate: ${input.proposedRate ? `${input.proposedRateCurrency || 'HKD'} ${input.proposedRate}` : 'Not specified'}
Match Score: ${matchScore}%

View all applications: ${jobApplicationsUrl}`,
          });
          
          // Send confirmation email to the freelancer
          if (ctx.user.email) {
            const myApplicationsUrl = `/freelancer/applications`;
            await notifyOwner({
              title: `[TO FREELANCER] Application Submitted: ${job.title}`,
              content: `Hi ${freelancerName},

Your application for "${job.title}" has been successfully submitted and is now awaiting response from the client.

Application Details:
- Job: ${job.title}
- Proposed Rate: ${input.proposedRate ? `${input.proposedRateCurrency || 'HKD'} ${input.proposedRate}` : 'Not specified'}
- Match Score: ${matchScore}%
- Status: Pending

The client will review your application and respond soon. You can track the status of all your applications at: ${myApplicationsUrl}

Good luck!
FreelanceHK Team`,
            });
          }
        }

        return { applicationId, matchScore };
      }),

    updateStatus: protectedProcedure
      .input(
        z.object({
          applicationId: z.number(),
          status: z.enum(["pending", "reviewed", "shortlisted", "accepted", "rejected"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const application = await db.getApplicationById(input.applicationId);
        if (!application) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });
        }

        // Check if user owns the job
        const job = await db.getJobById(application.jobId);
        if (!job || job.clientId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }

        await db.updateApplication(input.applicationId, { status: input.status });
        return { success: true };
      }),

    sendMessage: protectedProcedure
      .input(
        z.object({
          applicationId: z.number(),
          message: z.string().max(2000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const application = await db.getApplicationById(input.applicationId);
        if (!application) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });
        }

        // Check if user owns the job
        const job = await db.getJobById(application.jobId);
        if (!job || job.clientId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }

        await db.updateApplication(input.applicationId, { clientMessage: input.message });
        
        // Send notification to the freelancer
        await notifyOwner({
          title: `[TO FREELANCER] New Message from Client: ${job.title}`,
          content: `You have received a message from the client regarding your application for "${job.title}":\n\n${input.message}`,
        });

        return { success: true };
      }),

    getForJob: protectedProcedure.input(z.object({ jobId: z.number() })).query(async ({ ctx, input }) => {
      const job = await db.getJobById(input.jobId);
      if (!job || job.clientId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
      }

      return db.getApplicationsForJob(input.jobId);
    }),

    myApplications: protectedProcedure.query(async ({ ctx }) => {
      const profile = await db.getFreelancerProfileByUserId(ctx.user.id);
      if (!profile) {
        return [];
      }

      return db.getFreelancerApplications(profile.id);
    }),

    hasApplied: protectedProcedure.input(z.object({ jobId: z.number() })).query(async ({ ctx, input }) => {
      const profile = await db.getFreelancerProfileByUserId(ctx.user.id);
      if (!profile) return false;

      return db.hasApplied(input.jobId, profile.id);
    }),

    getMyApplicationForJob: protectedProcedure
      .input(z.object({ jobId: z.number() }))
      .query(async ({ ctx, input }) => {
        const profile = await db.getFreelancerProfileByUserId(ctx.user.id);
        if (!profile) return null;

        return db.getApplicationByJobAndFreelancer(input.jobId, profile.id);
      }),

    withdraw: protectedProcedure
      .input(z.object({ applicationId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        // Get freelancer profile
        const profile = await db.getFreelancerProfileByUserId(ctx.user.id);
        if (!profile) {
          throw new TRPCError({ code: "FORBIDDEN", message: "You must be a freelancer to withdraw an application" });
        }

        // Get application
        const application = await db.getApplicationById(input.applicationId);
        if (!application) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });
        }

        // Check if user owns the application
        if (application.freelancerId !== profile.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized to withdraw this application" });
        }

        // Only allow withdrawal if status is pending
        if (application.status !== "pending") {
          throw new TRPCError({ 
            code: "BAD_REQUEST", 
            message: "Can only withdraw applications that are still pending. The client has already responded to this application." 
          });
        }

        // Update application status to withdrawn
        await db.updateApplication(input.applicationId, { status: "withdrawn" });

        // Get job details for notification
        const job = await db.getJobById(application.jobId);
        if (job) {
          // Notify the client that the freelancer withdrew
          await notifyOwner({
            title: `[TO CLIENT] Application Withdrawn: ${job.title}`,
            content: `${ctx.user.name || "A freelancer"} has withdrawn their application for "${job.title}".`,
          });
        }

        return { success: true };
      }),
  }),

  // Messaging system
  messaging: router({
    // Get all conversations for the current user
    getConversations: protectedProcedure.query(async ({ ctx }) => {
      const conversations = await db.getUserConversations(ctx.user.id);
      
      // Enrich with participant info
      const enrichedConversations = await Promise.all(
        conversations.map(async (conv) => {
          const otherParticipantId = conv.participant1Id === ctx.user.id 
            ? conv.participant2Id 
            : conv.participant1Id;
          const otherUser = await db.getUserById(otherParticipantId);
          
          let jobTitle = null;
          if (conv.jobId) {
            const job = await db.getJobById(conv.jobId);
            jobTitle = job?.title || null;
          }
          
          // Get profile picture if user is a freelancer
          let profilePicture = null;
          if (otherUser) {
            const freelancerProfile = await db.getFreelancerProfileByUserId(otherUser.id);
            profilePicture = freelancerProfile?.profilePicture || null;
          }
          
          return {
            ...conv,
            otherParticipant: otherUser ? { id: otherUser.id, name: otherUser.name, profilePicture } : null,
            jobTitle,
          };
        })
      );
      
      return enrichedConversations;
    }),

    // Get messages for a specific conversation
    getMessages: protectedProcedure
      .input(z.object({ conversationId: z.number() }))
      .query(async ({ ctx, input }) => {
        const conversation = await db.getConversationById(input.conversationId);
        if (!conversation) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Conversation not found" });
        }
        
        // Check if user is a participant
        if (conversation.participant1Id !== ctx.user.id && conversation.participant2Id !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }
        
        // Mark messages as read
        await db.markMessagesAsRead(input.conversationId, ctx.user.id);
        
        const messages = await db.getConversationMessages(input.conversationId);
        
        // Enrich with sender info
        const enrichedMessages = await Promise.all(
          messages.map(async (msg) => {
            const sender = await db.getUserById(msg.senderId);
            return {
              ...msg,
              senderName: sender?.name || "Unknown",
              isOwnMessage: msg.senderId === ctx.user.id,
              readAt: msg.readAt ? new Date(msg.readAt).toISOString() : null,
            };
          })
        );
        
        return enrichedMessages;
      }),

    // Send a message in a conversation
    sendMessage: protectedProcedure
      .input(
        z.object({
          conversationId: z.number(),
          content: z.string().min(1).max(2000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const conversation = await db.getConversationById(input.conversationId);
        if (!conversation) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Conversation not found" });
        }
        
        // Check if user is a participant
        if (conversation.participant1Id !== ctx.user.id && conversation.participant2Id !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }
        
        const message = await db.sendMessage(input.conversationId, ctx.user.id, input.content);
        
        return message;
      }),

    // Start a new conversation with another user
    startConversation: protectedProcedure
      .input(
        z.object({
          otherUserId: z.number(),
          jobId: z.number().optional(),
          applicationId: z.number().optional(),
          initialMessage: z.string().min(1).max(2000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (input.otherUserId === ctx.user.id) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Cannot start conversation with yourself" });
        }
        
        const otherUser = await db.getUserById(input.otherUserId);
        if (!otherUser) {
          throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
        }
        
        // Get or create conversation
        const conversation = await db.getOrCreateConversation(
          ctx.user.id,
          input.otherUserId,
          input.jobId,
          input.applicationId
        );
        
        if (!conversation) {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create conversation" });
        }
        
        // Send the initial message
        const message = await db.sendMessage(conversation.id, ctx.user.id, input.initialMessage);
        
        return { conversation, message };
      }),

    // Get unread message count
    getUnreadCount: protectedProcedure.query(async ({ ctx }) => {
      return db.getUnreadMessageCount(ctx.user.id);
    }),

    // Get new messages since a timestamp (for real-time polling)
    getNewMessages: protectedProcedure
      .input(
        z.object({
          conversationId: z.number(),
          sinceTimestamp: z.string(), // ISO timestamp string
        })
      )
      .query(async ({ ctx, input }) => {
        const conversation = await db.getConversationById(input.conversationId);
        if (!conversation) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Conversation not found" });
        }
        
        // Check if user is a participant
        if (conversation.participant1Id !== ctx.user.id && conversation.participant2Id !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }
        
        const sinceDate = new Date(input.sinceTimestamp);
        const newMessages = await db.getNewMessages(input.conversationId, sinceDate);
        
        // Mark new messages as read
        if (newMessages.length > 0) {
          await db.markMessagesAsRead(input.conversationId, ctx.user.id);
        }
        
        // Enrich with sender info
        const enrichedMessages = await Promise.all(
          newMessages.map(async (msg) => {
            const sender = await db.getUserById(msg.senderId);
            return {
              ...msg,
              senderName: sender?.name || "Unknown",
              isOwnMessage: msg.senderId === ctx.user.id,
              readAt: msg.readAt ? new Date(msg.readAt).toISOString() : null,
            };
          })
        );
        
        return enrichedMessages;
      }),

    // Get read receipts for sent messages (for real-time read status updates)
    getReadReceipts: protectedProcedure
      .input(
        z.object({
          conversationId: z.number(),
        })
      )
      .query(async ({ ctx, input }) => {
        const conversation = await db.getConversationById(input.conversationId);
        if (!conversation) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Conversation not found" });
        }
        
        // Check if user is a participant
        if (conversation.participant1Id !== ctx.user.id && conversation.participant2Id !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }
        
        // Get read receipts for messages sent by this user
        const receipts = await db.getReadReceiptsForConversation(input.conversationId, ctx.user.id);
        
        return receipts.map(r => ({
          messageId: r.messageId,
          isRead: r.isRead === 1,
          readAt: r.readAt ? new Date(r.readAt).toISOString() : null,
        }));
      }),

    // Get conversation by ID with full details
    getConversation: protectedProcedure
      .input(z.object({ conversationId: z.number() }))
      .query(async ({ ctx, input }) => {
        const conversation = await db.getConversationById(input.conversationId);
        if (!conversation) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Conversation not found" });
        }
        
        // Check if user is a participant
        if (conversation.participant1Id !== ctx.user.id && conversation.participant2Id !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }
        
        const otherParticipantId = conversation.participant1Id === ctx.user.id 
          ? conversation.participant2Id 
          : conversation.participant1Id;
        const otherUser = await db.getUserById(otherParticipantId);
        
        // Get profile picture if user is a freelancer
        let profilePicture = null;
        if (otherUser) {
          const freelancerProfile = await db.getFreelancerProfileByUserId(otherUser.id);
          profilePicture = freelancerProfile?.profilePicture || null;
        }
        
        let jobTitle = null;
        if (conversation.jobId) {
          const job = await db.getJobById(conversation.jobId);
          jobTitle = job?.title || null;
        }
        
        return {
          ...conversation,
          otherParticipant: otherUser ? { id: otherUser.id, name: otherUser.name, profilePicture } : null,
          jobTitle,
        };
      }),

    // Update typing status (called when user is typing)
    updateTypingStatus: protectedProcedure
      .input(z.object({ conversationId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const conversation = await db.getConversationById(input.conversationId);
        if (!conversation) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Conversation not found" });
        }
        
        // Check if user is a participant
        if (conversation.participant1Id !== ctx.user.id && conversation.participant2Id !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }
        
        await db.updateTypingStatus(input.conversationId, ctx.user.id);
        return { success: true };
      }),

    // Clear typing status (called when user stops typing or sends message)
    clearTypingStatus: protectedProcedure
      .input(z.object({ conversationId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.clearTypingStatus(input.conversationId, ctx.user.id);
        return { success: true };
      }),

    // Get typing users in a conversation
    getTypingUsers: protectedProcedure
      .input(z.object({ conversationId: z.number() }))
      .query(async ({ ctx, input }) => {
        const conversation = await db.getConversationById(input.conversationId);
        if (!conversation) {
          return [];
        }
        
        // Check if user is a participant
        if (conversation.participant1Id !== ctx.user.id && conversation.participant2Id !== ctx.user.id) {
          return [];
        }
        
        const typingUsers = await db.getTypingUsers(input.conversationId, ctx.user.id);
        return typingUsers;
      }),
  }),

  // AI Assistance for job posting
  ai: router({
    // Generate job title suggestions
    suggestJobTitles: protectedProcedure
      .input(
        z.object({
          category: z.string().optional(),
          subCategory: z.string().optional(),
          keywords: z.string().optional(),
          language: z.enum(["en", "zh-TW", "zh-CN"]).default("en"),
        })
      )
      .mutation(async ({ input }) => {
        const { category, subCategory, keywords, language } = input;

        const languageInstruction = language === "zh-TW" 
          ? "Respond in Traditional Chinese (繁體中文)." 
          : language === "zh-CN" 
          ? "Respond in Simplified Chinese (简体中文)." 
          : "Respond in English.";

        const prompt = `You are a professional job posting assistant for a freelance platform in Hong Kong.

Generate 5 compelling and professional job titles based on the following information:
- Job Category: ${category || "Not specified"}
- Sub-Category: ${subCategory || "Not specified"}
- Keywords/Context: ${keywords || "Not specified"}

${languageInstruction}

Requirements:
1. Each title should be concise (5-10 words)
2. Titles should be professional and attractive to freelancers
3. Include relevant skills or technologies when appropriate
4. Make titles specific enough to attract qualified candidates

Return ONLY a JSON array of 5 title strings, no explanation needed.
Example format: ["Title 1", "Title 2", "Title 3", "Title 4", "Title 5"]`;

        try {
          const response = await invokeLLM({
            messages: [
              { role: "system", content: "You are a helpful job posting assistant. Always respond with valid JSON." },
              { role: "user", content: prompt },
            ],
          });

          const content = response.choices[0]?.message?.content;
          if (typeof content !== "string") {
            throw new Error("Invalid response from AI");
          }

          // Parse the JSON array from the response
          const jsonMatch = content.match(/\[([\s\S]*?)\]/);
          if (jsonMatch) {
            const titles = JSON.parse(jsonMatch[0]);
            return { titles: titles.slice(0, 5) };
          }

          return { titles: [] };
        } catch (error) {
          console.error("[AI] Failed to generate job titles:", error);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to generate job title suggestions",
          });
        }
      }),

    // Generate job description
    generateJobDescription: protectedProcedure
      .input(
        z.object({
          title: z.string(),
          category: z.string().optional(),
          subCategory: z.string().optional(),
          skills: z.array(z.string()).optional(),
          budgetRange: z.string().optional(),
          locationType: z.enum(["remote", "onsite", "hybrid"]).optional(),
          duration: z.string().optional(),
          additionalContext: z.string().optional(),
          language: z.enum(["en", "zh-TW", "zh-CN"]).default("en"),
        })
      )
      .mutation(async ({ input }) => {
        const { title, category, subCategory, skills, budgetRange, locationType, duration, additionalContext, language } = input;

        const languageInstruction = language === "zh-TW" 
          ? "Write the entire description in Traditional Chinese (繁體中文)." 
          : language === "zh-CN" 
          ? "Write the entire description in Simplified Chinese (简体中文)." 
          : "Write the entire description in English.";

        const prompt = `You are a professional job posting assistant for a freelance platform in Hong Kong.

Generate a comprehensive and professional job description based on the following information:
- Job Title: ${title}
- Category: ${category || "Not specified"}
- Sub-Category: ${subCategory || "Not specified"}
- Required Skills: ${skills?.join(", ") || "Not specified"}
- Budget Range: ${budgetRange || "Not specified"}
- Work Type: ${locationType || "Not specified"}
- Duration: ${duration || "Not specified"}
- Additional Context: ${additionalContext || "None"}

${languageInstruction}

Generate a job description with the following sections:
1. **Overview**: A brief introduction to the project/role (2-3 sentences)
2. **Responsibilities**: Key tasks and deliverables (4-6 bullet points)
3. **Requirements**: Skills and qualifications needed (4-6 bullet points)
4. **Nice to Have**: Optional but beneficial skills (2-3 bullet points)
5. **About the Project**: Additional context about the work environment or team

Make the description:
- Professional and engaging
- Clear about expectations
- Attractive to qualified freelancers
- Specific to the Hong Kong market when relevant

Return ONLY the job description text, formatted with markdown. Do not include the job title at the beginning.`;

        try {
          const response = await invokeLLM({
            messages: [
              { role: "system", content: "You are a helpful job posting assistant specializing in creating compelling job descriptions." },
              { role: "user", content: prompt },
            ],
          });

          const content = response.choices[0]?.message?.content;
          if (typeof content !== "string") {
            throw new Error("Invalid response from AI");
          }

          return { description: content.trim() };
        } catch (error) {
          console.error("[AI] Failed to generate job description:", error);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to generate job description",
          });
        }
      }),

    // Improve existing job description
    improveJobDescription: protectedProcedure
      .input(
        z.object({
          currentDescription: z.string(),
          title: z.string().optional(),
          improvementFocus: z.enum(["clarity", "engagement", "detail", "professionalism", "all"]).default("all"),
          language: z.enum(["en", "zh-TW", "zh-CN"]).default("en"),
        })
      )
      .mutation(async ({ input }) => {
        const { currentDescription, title, improvementFocus, language } = input;

        const languageInstruction = language === "zh-TW" 
          ? "Respond in Traditional Chinese (繁體中文)." 
          : language === "zh-CN" 
          ? "Respond in Simplified Chinese (简体中文)." 
          : "Respond in English.";

        const focusInstructions = {
          clarity: "Focus on making the description clearer and easier to understand.",
          engagement: "Focus on making the description more engaging and attractive to freelancers.",
          detail: "Focus on adding more specific details and requirements.",
          professionalism: "Focus on making the tone more professional and polished.",
          all: "Improve clarity, engagement, detail, and professionalism.",
        };

        const prompt = `You are a professional job posting editor for a freelance platform.

Improve the following job description:

---
${currentDescription}
---

${title ? `Job Title: ${title}` : ""}

Improvement Focus: ${focusInstructions[improvementFocus]}

${languageInstruction}

Provide an improved version of the job description that:
1. Maintains the original intent and key information
2. Improves based on the specified focus area
3. Uses proper formatting with markdown
4. Is professional and attractive to qualified freelancers

Return ONLY the improved job description text.`;

        try {
          const response = await invokeLLM({
            messages: [
              { role: "system", content: "You are a helpful editor specializing in improving job descriptions." },
              { role: "user", content: prompt },
            ],
          });

          const content = response.choices[0]?.message?.content;
          if (typeof content !== "string") {
            throw new Error("Invalid response from AI");
          }

          return { description: content.trim() };
        } catch (error) {
          console.error("[AI] Failed to improve job description:", error);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to improve job description",
          });
        }
      }),

    // AI Cover Letter Generation for Freelancers
    generateCoverLetter: protectedProcedure
    .input(
      z.object({
        jobTitle: z.string(),
        jobDescription: z.string(),
        jobRequirements: z.string().optional(),
        requiredSkills: z.array(z.string()).optional(),
        freelancerTitle: z.string().optional(),
        freelancerSkills: z.array(z.string()).optional(),
        freelancerExperience: z.string().optional(),
        tone: z.enum(["professional", "friendly", "enthusiastic", "confident"]).default("professional"),
        language: z.enum(["en", "zh-TW", "zh-CN"]).default("en"),
      })
    )
    .mutation(async ({ input }) => {
      const {
        jobTitle,
        jobDescription,
        jobRequirements,
        requiredSkills,
        freelancerTitle,
        freelancerSkills,
        freelancerExperience,
        tone,
        language,
      } = input;

      const languageInstruction =
        language === "zh-TW"
          ? "Write the entire cover letter in Traditional Chinese (繁體中文)."
          : language === "zh-CN"
          ? "Write the entire cover letter in Simplified Chinese (简体中文)."
          : "Write the entire cover letter in English.";

      const toneInstructions = {
        professional: "Use a formal, professional tone suitable for corporate clients.",
        friendly: "Use a warm, approachable tone while maintaining professionalism.",
        enthusiastic: "Show genuine excitement and passion for the opportunity.",
        confident: "Project confidence and expertise while remaining humble.",
      };

      const prompt = `You are an expert career coach helping a freelancer write a compelling cover letter for a job application on a freelance platform.

**Job Details:**
- Job Title: ${jobTitle}
- Job Description: ${jobDescription}
- Requirements: ${jobRequirements || "Not specified"}
- Required Skills: ${requiredSkills?.join(", ") || "Not specified"}

**Freelancer Profile:**
- Professional Title: ${freelancerTitle || "Not specified"}
- Skills: ${freelancerSkills?.join(", ") || "Not specified"}
- Experience/Background: ${freelancerExperience || "Not specified"}

**Writing Style:**
${toneInstructions[tone]}

${languageInstruction}

**Instructions:**
1. Write a compelling cover letter (200-400 words) that:
   - Opens with a strong hook that shows understanding of the job requirements
   - Highlights relevant skills and experience that match the job
   - Demonstrates enthusiasm for the specific project/role
   - Includes a clear call to action
2. Make it personal and specific to this job - avoid generic phrases
3. Focus on value the freelancer can bring to the client
4. Keep it concise and easy to read
5. Do NOT include salutation (Dear...) or closing signature

Return ONLY the cover letter text, no additional commentary.`;

      try {
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content:
                "You are an expert career coach specializing in helping freelancers write winning cover letters. Your cover letters are known for being personalized, compelling, and effective at landing jobs.",
            },
            { role: "user", content: prompt },
          ],
        });

        const content = response.choices[0]?.message?.content;
        if (typeof content !== "string") {
          throw new Error("Invalid response from AI");
        }

        return { coverLetter: content.trim() };
      } catch (error) {
        console.error("[AI] Failed to generate cover letter:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate cover letter",
        });
      }
    }),

    // Improve existing cover letter
    improveCoverLetter: protectedProcedure
    .input(
      z.object({
        currentCoverLetter: z.string(),
        jobTitle: z.string(),
        jobDescription: z.string().optional(),
        improvementFocus: z.enum(["conciseness", "impact", "relevance", "tone", "all"]).default("all"),
        language: z.enum(["en", "zh-TW", "zh-CN"]).default("en"),
      })
    )
    .mutation(async ({ input }) => {
      const { currentCoverLetter, jobTitle, jobDescription, improvementFocus, language } = input;

      const languageInstruction =
        language === "zh-TW"
          ? "Respond in Traditional Chinese (繁體中文)."
          : language === "zh-CN"
          ? "Respond in Simplified Chinese (简体中文)."
          : "Respond in English.";

      const focusInstructions = {
        conciseness: "Focus on making the cover letter more concise and impactful, removing unnecessary words.",
        impact: "Focus on making the opening stronger and adding more compelling language.",
        relevance: "Focus on better aligning the content with the job requirements.",
        tone: "Focus on improving the professional tone and flow.",
        all: "Improve conciseness, impact, relevance, and tone.",
      };

      const prompt = `You are an expert career coach improving a freelancer's cover letter.

**Current Cover Letter:**
---
${currentCoverLetter}
---

**Job Context:**
- Job Title: ${jobTitle}
${jobDescription ? `- Job Description: ${jobDescription}` : ""}

**Improvement Focus:** ${focusInstructions[improvementFocus]}

${languageInstruction}

**Instructions:**
1. Improve the cover letter based on the specified focus area
2. Maintain the original intent and key points
3. Keep it within 200-400 words
4. Make it more compelling and professional
5. Do NOT include salutation or closing signature

Return ONLY the improved cover letter text.`;

      try {
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: "You are an expert editor specializing in improving cover letters for freelancers.",
            },
            { role: "user", content: prompt },
          ],
        });

        const content = response.choices[0]?.message?.content;
        if (typeof content !== "string") {
          throw new Error("Invalid response from AI");
        }

        return { coverLetter: content.trim() };
      } catch (error) {
        console.error("[AI] Failed to improve cover letter:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to improve cover letter",
        });
      }
    }),
  }),

  // Job Recommendations for Freelancers
  recommendations: router({
    // Get personalized job recommendations for the current freelancer
    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.userType !== "freelancer") {
        return [];
      }
      const profile = await db.getFreelancerProfileByUserId(ctx.user.id);
      if (!profile) return [];
      return db.getFreelancerRecommendations(profile.id);
    }),

    // Mark a recommendation as viewed
    markViewed: protectedProcedure
      .input(z.object({ recommendationId: z.number() }))
      .mutation(async ({ input }) => {
        await db.markRecommendationViewed(input.recommendationId);
        return { success: true };
      }),

    // Mark a recommendation as clicked (user clicked through to job)
    markClicked: protectedProcedure
      .input(z.object({ recommendationId: z.number() }))
      .mutation(async ({ input }) => {
        await db.markRecommendationClicked(input.recommendationId);
        return { success: true };
      }),

    // Generate recommendations for a newly posted job
    generateForJob: protectedProcedure
      .input(z.object({ jobId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        // Verify job belongs to user
        const job = await db.getJobById(input.jobId);
        if (!job) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
        }
        if (job.clientId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }

        // Get matched freelancers
        const matchedFreelancers = await db.getFreelancersForJobMatching(input.jobId);

        // Create recommendations
        const recommendations = [];
        for (const freelancer of matchedFreelancers) {
          try {
            const rec = await db.createJobRecommendation({
              freelancerId: freelancer.profile.id,
              jobId: input.jobId,
              matchScore: freelancer.matchScore,
              matchReasons: freelancer.matchReasons,
            });
            if (rec) {
              recommendations.push({
                ...rec,
                freelancer,
              });
            }
          } catch (error) {
            console.warn(`[Recommendations] Failed to create for freelancer ${freelancer.profile.id}:`, error);
          }
        }

        // Send notifications to freelancers with immediate alerts
        const immediateAlerts = matchedFreelancers.filter(
          f => !f.prefs || f.prefs.alertFrequency === "immediate"
        );

        for (const freelancer of immediateAlerts) {
          try {
            // Send notification email
            await notifyOwner({
              title: `[TO FREELANCER] New Job Match: ${job.title}`,
              content: `A new job matching your skills has been posted on FreelanceHK!\n\n` +
                `Job: ${job.title}\n` +
                `Category: ${job.category}\n` +
                `Match Score: ${freelancer.matchScore}%\n\n` +
                `Why this matches you:\n${freelancer.matchReasons.map(r => `- ${r}`).join('\n')}\n\n` +
                `View the job and apply now!`,
            });
          } catch (error) {
            console.warn(`[Recommendations] Failed to notify freelancer ${freelancer.user.id}:`, error);
          }
        }

        return {
          success: true,
          recommendationsCreated: recommendations.length,
          notificationsSent: immediateAlerts.length,
        };
      }),
  }),

  // Notification Preferences
  notificationPreferences: router({
    // Get current user's notification preferences
    get: protectedProcedure.query(async ({ ctx }) => {
      const prefs = await db.getNotificationPreferences(ctx.user.id);
      // Return defaults if no preferences set
      return prefs || {
        userId: ctx.user.id,
        // Notification type toggles
        jobRecommendations: 1,
        savedJobAlerts: 1,
        savedJobExpiring: 1,
        applicationUpdates: 1,
        messageNotifications: 1,
        // Delivery methods
        inAppEnabled: 1,
        emailEnabled: 1,
        // Job recommendation filters
        minMatchScore: 60,
        alertFrequency: "immediate",
        preferredCategories: null,
        preferredLocationTypes: null,
        minBudget: null,
        budgetCurrency: "HKD",
        // Quiet hours
        quietHoursEnabled: 0,
        quietHoursStart: null,
        quietHoursEnd: null,
      };
    }),

    // Update notification preferences
    update: protectedProcedure
      .input(
        z.object({
          // Notification type toggles
          jobRecommendations: z.number().min(0).max(1).optional(),
          savedJobAlerts: z.number().min(0).max(1).optional(),
          savedJobExpiring: z.number().min(0).max(1).optional(),
          applicationUpdates: z.number().min(0).max(1).optional(),
          messageNotifications: z.number().min(0).max(1).optional(),
          // Delivery methods
          inAppEnabled: z.number().min(0).max(1).optional(),
          emailEnabled: z.number().min(0).max(1).optional(),
          // Job recommendation filters
          minMatchScore: z.number().min(0).max(100).optional(),
          alertFrequency: z.enum(["immediate", "daily", "weekly", "never"]).optional(),
          preferredCategories: z.array(z.string()).nullable().optional(),
          preferredLocationTypes: z.array(z.string()).nullable().optional(),
          minBudget: z.string().nullable().optional(),
          budgetCurrency: z.string().optional(),
          // Quiet hours
          quietHoursEnabled: z.number().min(0).max(1).optional(),
          quietHoursStart: z.string().nullable().optional(),
          quietHoursEnd: z.string().nullable().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const updated = await db.upsertNotificationPreferences(ctx.user.id, input);
        return updated;
      }),

    // Update a single notification type toggle
    toggleNotificationType: protectedProcedure
      .input(
        z.object({
          type: z.enum(["jobRecommendations", "savedJobAlerts", "savedJobExpiring", "applicationUpdates", "messageNotifications"]),
          enabled: z.boolean(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const updateData = { [input.type]: input.enabled ? 1 : 0 };
        const updated = await db.upsertNotificationPreferences(ctx.user.id, updateData);
        return updated;
      }),

    // Update delivery method preference
    toggleDeliveryMethod: protectedProcedure
      .input(
        z.object({
          method: z.enum(["inAppEnabled", "emailEnabled"]),
          enabled: z.boolean(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const updateData = { [input.method]: input.enabled ? 1 : 0 };
        const updated = await db.upsertNotificationPreferences(ctx.user.id, updateData);
        return updated;
      }),

    // Update quiet hours settings
    updateQuietHours: protectedProcedure
      .input(
        z.object({
          enabled: z.boolean(),
          startTime: z.string().nullable().optional(),
          endTime: z.string().nullable().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const updateData = {
          quietHoursEnabled: input.enabled ? 1 : 0,
          quietHoursStart: input.startTime || null,
          quietHoursEnd: input.endTime || null,
        };
        const updated = await db.upsertNotificationPreferences(ctx.user.id, updateData);
        return updated;
      }),
  }),

  // Saved Jobs
  savedJobs: router({
    // Get all saved jobs for current user
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getSavedJobs(ctx.user.id);
    }),

    // Get IDs of all saved jobs (for quick lookup)
    savedIds: protectedProcedure.query(async ({ ctx }) => {
      return db.getSavedJobIds(ctx.user.id);
    }),

    // Check if a specific job is saved
    isSaved: protectedProcedure
      .input(z.object({ jobId: z.number() }))
      .query(async ({ ctx, input }) => {
        return db.isJobSaved(ctx.user.id, input.jobId);
      }),

    // Save a job
    save: protectedProcedure
      .input(
        z.object({
          jobId: z.number(),
          note: z.string().max(500).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const saved = await db.saveJob(ctx.user.id, input.jobId, input.note);
        return { success: true, savedJob: saved };
      }),

    // Unsave a job
    unsave: protectedProcedure
      .input(z.object({ jobId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.unsaveJob(ctx.user.id, input.jobId);
        return { success: true };
      }),

    // Update note on a saved job
    updateNote: protectedProcedure
      .input(
        z.object({
          jobId: z.number(),
          note: z.string().max(500).nullable(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const saved = await db.saveJob(ctx.user.id, input.jobId, input.note || undefined);
        return { success: true, savedJob: saved };
      }),
  }),

  // In-app Notifications
  notifications: router({
    // Get user's notifications
    list: protectedProcedure
      .input(
        z.object({
          limit: z.number().min(1).max(100).default(50),
          includeRead: z.boolean().default(false),
        }).optional()
      )
      .query(async ({ ctx, input }) => {
        const { limit = 50, includeRead = false } = input || {};
        return db.getUserNotifications(ctx.user.id, limit, includeRead);
      }),

    // Get unread count
    unreadCount: protectedProcedure.query(async ({ ctx }) => {
      return db.getUnreadNotificationCount(ctx.user.id);
    }),

    // Mark notification as read
    markAsRead: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.markNotificationAsRead(input.notificationId, ctx.user.id);
        return { success: true };
      }),

    // Mark all notifications as read
    markAllAsRead: protectedProcedure.mutation(async ({ ctx }) => {
      await db.markAllNotificationsAsRead(ctx.user.id);
      return { success: true };
    }),

    // Delete a notification
    delete: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteNotification(input.notificationId, ctx.user.id);
        return { success: true };
      }),

    // Process saved job notifications (called by cron or admin)
    processSavedJobAlerts: protectedProcedure.mutation(async ({ ctx }) => {
      const { closedJobs, expiringJobs } = await db.getSavedJobsWithStatusChanges();
      
      const notificationsToCreate: Array<{
        userId: number;
        type: "saved_job_closed" | "saved_job_expiring";
        title: string;
        message: string;
        jobId: number;
        link: string;
      }> = [];
      
      // Process closed jobs
      for (const { savedJob, job, user } of closedJobs) {
        notificationsToCreate.push({
          userId: user.id,
          type: "saved_job_closed",
          title: "Saved Job Closed",
          message: `The job "${job.title}" you saved has been closed.`,
          jobId: job.id,
          link: `/jobs/${job.id}`,
        });
        
        // Record that we notified about this
        await db.recordSavedJobNotification(savedJob.id, "closed");
      }
      
      // Process expiring jobs
      for (const { savedJob, job, user } of expiringJobs) {
        const deadline = new Date(job.deadline!);
        const daysLeft = Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        
        notificationsToCreate.push({
          userId: user.id,
          type: "saved_job_expiring",
          title: "Saved Job Expiring Soon",
          message: `The job "${job.title}" you saved expires in ${daysLeft} day${daysLeft === 1 ? '' : 's'}. Apply now before it's too late!`,
          jobId: job.id,
          link: `/jobs/${job.id}`,
        });
        
        // Record that we notified about this
        await db.recordSavedJobNotification(savedJob.id, "expiring_soon");
      }
      
      // Create all notifications in batch
      if (notificationsToCreate.length > 0) {
        await db.createNotificationsBatch(notificationsToCreate);
      }
      
      return {
        success: true,
        processed: {
          closed: closedJobs.length,
          expiring: expiringJobs.length,
        },
      };
    }),
  }),

  // Admin management
  admin: router({
    // Check if current user is admin
    isAdmin: protectedProcedure.query(({ ctx }) => {
      return { isAdmin: ctx.user.role === "admin" };
    }),

    // Get admin dashboard stats
    getStats: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }
      return db.getAdminStats();
    }),

    // List all users with pagination and filters
    listUsers: protectedProcedure
      .input(z.object({
        search: z.string().optional(),
        role: z.enum(["user", "admin"]).optional(),
        userType: z.enum(["client", "freelancer"]).optional(),
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
      }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }
        return db.getAllUsers(input);
      }),

    // List all jobs with pagination and filters
    listJobs: protectedProcedure
      .input(z.object({
        search: z.string().optional(),
        status: z.string().optional(),
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
      }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }
        return db.getAllJobsForAdmin(input);
      }),

    // Update user role (grant/revoke admin)
    updateUserRole: protectedProcedure
      .input(z.object({
        userId: z.number(),
        role: z.enum(["user", "admin"]),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }
        
        // Prevent admin from removing their own admin role
        if (input.userId === ctx.user.id && input.role === "user") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Cannot remove your own admin privileges" });
        }
        
        await db.updateUserRole(input.userId, input.role);
        return { success: true };
      }),

    // Delete a user and all their data
    deleteUser: protectedProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }
        
        // Prevent admin from deleting themselves
        if (input.userId === ctx.user.id) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Cannot delete your own account" });
        }
        
        await db.deleteUser(input.userId);
        return { success: true };
      }),

    // Delete a job
    deleteJob: protectedProcedure
      .input(z.object({ jobId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }
        
        await db.adminDeleteJob(input.jobId);
        return { success: true };
      }),

    // Delete a freelancer profile (keeps user account)
    deleteFreelancerProfile: protectedProcedure
      .input(z.object({ profileId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }
        
        await db.adminDeleteFreelancerProfile(input.profileId);
        return { success: true };
      }),

    // Analytics: Get jobs analytics
    getJobsAnalytics: protectedProcedure
      .input(z.object({ range: z.enum(["daily", "weekly", "monthly", "yearly"]) }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }
        return db.getJobsAnalytics(input.range);
      }),

    // Analytics: Get users analytics
    getUsersAnalytics: protectedProcedure
      .input(z.object({ range: z.enum(["daily", "weekly", "monthly", "yearly"]) }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }
        return db.getUsersAnalytics(input.range);
      }),

    // Analytics: Get clients analytics
    getClientsAnalytics: protectedProcedure
      .input(z.object({ range: z.enum(["daily", "weekly", "monthly", "yearly"]) }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }
        return db.getClientsAnalytics(input.range);
      }),

    // Analytics: Get freelancers analytics
    getFreelancersAnalytics: protectedProcedure
      .input(z.object({ range: z.enum(["daily", "weekly", "monthly", "yearly"]) }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }
        return db.getFreelancersAnalytics(input.range);
      }),

    // Analytics: Get applications analytics
    getApplicationsAnalytics: protectedProcedure
      .input(z.object({ range: z.enum(["daily", "weekly", "monthly", "yearly"]) }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }
        return db.getApplicationsAnalytics(input.range);
      }),

    // Analytics: Get job status over time
    getJobStatusOverTime: protectedProcedure
      .input(z.object({ range: z.enum(["daily", "weekly", "monthly", "yearly"]) }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }
        return db.getJobStatusOverTime(input.range);
      }),
  }),

  // Contact Messages Router
  contact: router({
    // Submit a contact message (public or authenticated)
    submit: publicProcedure
      .input(
        z.object({
          name: z.string().min(1).max(200),
          email: z.string().email().max(320),
          subject: z.string().min(1).max(200),
          message: z.string().min(1).max(5000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const result = await db.createContactMessage({
          userId: ctx.user?.id,
          name: input.name,
          email: input.email,
          subject: input.subject,
          message: input.message,
        });
        if (!result) {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to submit message" });
        }
        return { success: true, id: result.id };
      }),

    // Get user's own contact messages
    myMessages: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserContactMessages(ctx.user.id);
    }),

    // Admin: Get all contact messages with pagination
    list: protectedProcedure
      .input(
        z.object({
          status: z.enum(["new", "read", "replied", "closed"]).optional(),
          page: z.number().min(1).default(1),
          limit: z.number().min(1).max(100).default(20),
        })
      )
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }
        return db.getContactMessages(input);
      }),

    // Admin: Get a single contact message
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }
        const message = await db.getContactMessageById(input.id);
        if (!message) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Message not found" });
        }
        // Mark as read if new
        if (message.status === "new") {
          await db.updateContactMessageStatus(input.id, "read");
        }
        return message;
      }),

    // Admin: Update message status
    updateStatus: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["new", "read", "replied", "closed"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }
        await db.updateContactMessageStatus(input.id, input.status);
        return { success: true };
      }),

    // Admin: Reply to a contact message
    reply: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          reply: z.string().min(1).max(5000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }
        
        // Get the contact message details before replying
        const contactMessage = await db.getContactMessageById(input.id);
        if (!contactMessage) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Contact message not found" });
        }
        
        await db.replyToContactMessage(input.id, ctx.user.id, input.reply);
        
        // Send email notification to the user
        try {
          const subjectMap: Record<string, string> = {
            general: "General Inquiry",
            support: "Technical Support",
            feedback: "Feedback & Suggestions",
            billing: "Billing & Payments",
            issue: "Report an Issue",
            partnership: "Partnership Inquiry",
            other: "Other",
          };
          const subjectLabel = subjectMap[contactMessage.subject] || contactMessage.subject;
          
          await notifyOwner({
            title: `[TO USER] Reply to Your Contact Message: ${subjectLabel}`,
            content: `Dear ${contactMessage.name},\n\nThank you for contacting FreelanceHK. We have reviewed your message and here is our response:\n\n---\nYour Original Message:\n"${contactMessage.message.substring(0, 500)}${contactMessage.message.length > 500 ? '...' : ''}"\n\n---\nOur Response:\n${input.reply}\n\n---\n\nIf you have any further questions, please don't hesitate to contact us again.\n\nBest regards,\nFreelanceHK Support Team`,
          });
        } catch (emailError) {
          console.error("Failed to send contact reply email notification:", emailError);
          // Don't fail the mutation if email fails
        }
        
        return { success: true };
      }),

    // Admin: Get contact message statistics
    stats: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }
      return db.getContactMessageStats();
    }),
  }),
});

export type AppRouter = typeof appRouter;
