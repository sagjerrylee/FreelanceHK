# FreelanceHK - Project TODO

## Core Features

- [x] User registration with role selection (client/freelancer)
- [x] Role-based authentication and access control
- [x] Client dashboard with job posting form
- [x] Job posting with description, timeframe, budget, location, requirements
- [x] Freelancer profile creation with self-introduction
- [x] Freelancer skills management
- [x] Job listing page sorted by posting date
- [x] Skill-based matching algorithm
- [x] Job detail view with matched freelancers
- [x] Freelancer search and filtering
- [x] Application management system for freelancers
- [x] Application status tracking for clients

## UI/UX

- [x] Professional elegant design theme
- [x] Responsive layout for all pages
- [x] Landing page with platform introduction
- [x] Navigation and routing setup

## Updates

- [x] Rename website from FreelanceHub to FreelanceHK

- [x] Email notification to client when new job post is created
- [x] Email notification to freelancer when profile is created
- [x] Email notification to freelancer when profile is modified
- [x] Multi-language support (English, Traditional Chinese, Simplified Chinese)
- [x] Language switcher component
- [x] Translate all UI text
- [x] Allow users to switch between freelancer and client roles
- [x] Role switcher UI component in navbar
- [x] Add main job category dropdown (mandatory) to job posting form
- [x] Add sub-category cascade dropdown (optional) based on main category selection
- [x] Store category data in database
- [x] Add structured skill categories with main and sub-categories
- [x] Update job posting form with skill category selection dropdowns
- [x] Allow clients to select skills from predefined categories
- [x] Limit clients to selecting maximum 5 required skills in job posting form
- [x] Add search functionality to job category dropdown
- [x] Add search functionality to skill category and skill dropdowns
- [x] Add currency selector to budget section with HKD as default
- [x] Include top 10 popular currencies (USD, EUR, GBP, JPY, CNY, etc.)
- [x] Add currency selector (top 10, default HKD) to job application form for proposed rate
- [x] Remove Est. Duration field from job application form
- [x] Limit cover letter to 1000 characters with character counter
- [x] Fix Cover Letter box width in job application form
- [x] Disable resize extension on Cover Letter textarea (already applied with resize-none class)
- [x] Add skill categories and sub-skills selection to freelancer profile form
- [x] Replicate the same skill category structure from job posting form
- [x] Remove popular skills section from freelancer profile form
- [x] Email notification to client when freelancer applies to their job
- [x] Include URL to job applications page in the notification email
- [x] Remove Hourly Rate field from freelancer profile
- [x] Remove Availability field from freelancer profile
- [x] Add client message field to job applications
- [x] Create API for clients to send messages to applicants
- [x] Update JobApplications page with message input UI
- [x] Display client messages to freelancers in My Applications page
- [x] Create conversations and messages database tables
- [x] Build messaging API endpoints (list conversations, get messages, send message)
- [x] Create Inbox page with conversation list
- [x] Create conversation thread UI with message history
- [x] Add inbox link to navigation for both clients and freelancers
- [x] Add Chat button to start conversations from job applications
- [x] Add Send Message button on freelancer profile page for clients to message freelancers
- [x] Add Send Message button on job detail page for freelancers to message clients
- [x] Add unread message notification badge on Inbox menu item in navbar
- [x] Add typing indicator database table/storage for tracking typing status
- [x] Create backend API endpoints for updating and fetching typing status
- [x] Add typing indicator UI component in Inbox conversation view
- [x] Implement typing detection and status updates on message input
- [x] Add profilePicture field to freelancer_profiles table
- [x] Create backend API endpoint for profile picture upload using S3 storage
- [x] Add profile picture upload UI to freelancer profile/settings page
- [x] Display profile picture on freelancer profile page, freelancer cards, and messaging
- [x] Install react-image-crop library for image cropping
- [x] Create ImageCropper component with circular crop area
- [x] Integrate cropping dialog into profile picture upload flow
- [x] Process cropped image and upload to S3
- [x] Add "Driving & Transport Services" to job categories with sub-categories
- [x] Add "Driving & Transport Services" to skill categories for freelancers
- [x] Add preferredJobCategories field to freelancer_profiles database schema
- [x] Update backend API to save and retrieve job category preferences
- [x] Add job category multi-select UI to freelancer profile creation/edit page
- [x] Display preferred job categories on freelancer profile view
- [x] Update backend API to support job filtering (category, location, budget range, work type)
- [x] Update backend API to support job sorting (posted date, budget)
- [x] Add Job Category filter dropdown to Browse Jobs page
- [x] Add Location filter input to Browse Jobs page
- [x] Add Budget Range filter (min/max) to Browse Jobs page
- [x] Add Work Type filter dropdown to Browse Jobs page
- [x] Add Sort dropdown (posted date, budget) to Browse Jobs page
- [x] Hide "Find Freelancers" from freelancers (show only to clients)
- [x] Hide "Browse Jobs" from clients (show only to freelancers)
- [x] Hide freelancer email from clients on freelancer profile page
- [x] Ensure Portfolio URL field is in the profile edit form
- [x] Verify Portfolio URL displays correctly on freelancer profile for clients
- [x] Display freelancer skills as tags on profile page
- [x] Display freelancer skills as tags on freelancer cards in listing
- [x] Add skill tag filter to Find Freelancers page
- [x] Update backend API to support filtering freelancers by skills
- [x] Add job status field (Open, Closed, Cancelled) to jobs table if not exists
- [x] Create backend API endpoint to update job status
- [x] Add job status editing UI on client dashboard/job management page
- [x] Filter Browse Jobs page to only show Open status jobs
- [x] Display job status badge on job cards and detail pages
- [x] Create job edit page with form for title, description, requirements, budget, location, duration
- [x] Add Edit button to client dashboard job list
- [x] Add Edit button to job detail page for job owner
- [x] Update backend API to handle job updates
- [x] Implement auto-save to local storage with debouncing for job edits
- [x] Add draft recovery dialog when returning to edit page with unsaved changes
- [x] Clear draft from local storage on successful job update
- [x] Add visual indicator showing auto-save status (saving/saved/unsaved)
- [x] Create seed script for 10 test clients
- [x] Create seed script for 100 job posts across various categories
- [x] Create seed script for 20 freelancers with different skills
- [x] Create backend API endpoint for AI job title suggestions
- [x] Create backend API endpoint for AI job description generation
- [x] Add AI assist button to job title field in PostJob form
- [x] Add AI assist button to job description field in PostJob form
- [x] Create AI assistance dialog/modal for generating content
- [x] Integrate AI suggestions with form fields
- [x] Create backend API endpoint for AI cover letter generation
- [x] Build AICoverLetterAssistant frontend component
- [x] Integrate AI assist button into job application form cover letter field
- [x] Write unit tests for AI cover letter generation

## AI Job Matching & Recommendations
- [x] Add job_recommendations table to track sent recommendations
- [x] Add notification_preferences table for freelancer job alerts
- [x] Create AI job matching algorithm based on skills, categories, and experience
- [x] Create backend API endpoint for generating job recommendations
- [x] Build notification preferences UI in freelancer settings
- [x] Integrate job matching into job posting workflow (trigger on new job)
- [x] Send email notifications with personalized job recommendations
- [x] Write unit tests for AI job matching feature

## Freelancer Recommendations Page
- [x] Create FreelancerRecommendations page component
- [x] Add filtering options (category, work type, budget range, match score)
- [x] Add sorting options (match score, date posted, budget)
- [x] Add pagination for large result sets
- [x] Add route to App.tsx
- [x] Update JobRecommendations component to link to new page

## Saved/Bookmarked Jobs Feature
- [x] Add saved_jobs database table
- [x] Create backend API endpoints for save/unsave jobs
- [x] Add bookmark button to job cards in recommendations
- [x] Add bookmark button to job detail page
- [x] Create SavedJobs page with filtering
- [x] Add route to App.tsx
- [x] Write unit tests for saved jobs feature

## Saved Job Expiration Notifications
- [x] Add in-app notifications table to database
- [x] Add deadline field to jobs table for expiration tracking
- [x] Create notification sending logic for job status changes
- [x] Add notification preferences for saved job alerts
- [x] Build in-app notification bell/dropdown UI
- [x] Create notification center page
- [x] Trigger notifications when saved jobs are closed/filled
- [x] Trigger notifications when saved jobs are expiring soon (3 days before deadline)
- [x] Write unit tests for notification feature

## Customizable Notification Preferences
- [x] Extend notification_preferences table with granular settings
- [x] Add notification type toggles (job recommendations, saved job alerts, application updates, messages)
- [x] Add delivery method preferences (in-app, email)
- [x] Add quiet hours settings
- [x] Create backend API endpoints for preferences CRUD
- [x] Build notification preferences UI with toggle switches
- [x] Integrate preferences into notification sending logic
- [x] Write unit tests for notification preferences

## Bug Fixes / Changes
- [x] Remove email notification when sending a new message in conversations

## Real-time Message Updates
- [x] Create backend API endpoint for fetching new messages since timestamp
- [x] Implement polling mechanism in Inbox conversation view
- [x] Add visual indicators for new message arrival (sound, animation)
- [x] Auto-scroll to new messages
- [x] Update unread count in real-time
- [x] Write tests for real-time messaging feature

## Read Receipts Feature
- [x] Add readAt timestamp field to messages table
- [x] Update markMessagesAsRead to set readAt timestamp
- [x] Create getReadReceipts endpoint for fetching read status
- [x] Update backend to return read status with messages
- [x] Add read receipt indicators (checkmarks) to sent messages
- [x] Show "Seen" timestamp for read messages
- [x] Update read status in real-time via polling
- [x] Write tests for read receipts feature

## Browse Jobs Split-Panel Layout
- [x] Redesign Jobs.tsx with two-panel layout
- [x] Left panel: job list with limited info (title, category, budget, location)
- [x] Right panel: full job details when a job is selected
- [x] Add job selection state management
- [x] Responsive design for mobile (stack panels vertically)
- [x] Add smooth transitions between job selections

## Bug Fixes
- [x] Fix left panel scroll in Browse Jobs page to show all available jobs

## Enhanced Freelancer Search
- [x] Update backend API to search across all freelancer fields (name, bio, skills, location, categories, portfolio)
- [x] Update frontend search placeholder and UI to indicate full-text search
- [x] Test search functionality across all fields

## Application Submission Email Notification
- [x] Add email notification to freelancer when they submit a job application
- [x] Include job title and confirmation that application is awaiting client response

## Application Withdrawal Feature
- [x] Add "withdrawn" status to application status enum
- [x] Create backend API endpoint for freelancers to withdraw applications
- [x] Add withdraw button to My Applications page
- [x] Only allow withdrawal when status is "pending"
- [x] Write unit tests for withdrawal feature

## Email Notification Prefixes
- [x] Add [TO CLIENT] prefix to client-targeted email notifications
- [x] Add [TO FREELANCER] prefix to freelancer-targeted email notifications
- [x] System/owner notifications not needed (all go through notifyOwner)

## Bug Fix - Missing Withdraw Button
- [x] Withdraw button exists on My Applications page (confirmed working)
- [x] Add withdraw button to Job Detail page sidebar for pending applications

## Branding Fix
- [ ] Rename "Continue to FreelanceHub" to "Continue to FreelanceHK" on sign-in page

## Administrator System
- [x] Add admin role to user schema (role field with 'user' and 'admin' values)
- [x] Create admin-only API procedures for managing users
- [x] Create admin API to delete/deactivate jobs
- [x] Create admin API to delete/deactivate freelancer profiles
- [x] Create admin API to delete/deactivate client accounts
- [x] Create admin API to grant/revoke admin privileges
- [x] Build Admin Dashboard page with user management
- [x] Build Admin Dashboard with job management
- [x] Add admin navigation and access control
- [x] Write unit tests for admin functionality

## Admin Analytics Charts
- [x] Create backend API endpoints for analytics data (jobs, users, clients, freelancers, applications)
- [x] Build AdminAnalytics component with Chart.js
- [x] Add time range selector (daily, weekly, monthly, yearly)
- [x] Jobs analytics: line chart over time + doughnut chart for status breakdown
- [x] Users analytics: bar chart over time + doughnut chart for user type breakdown
- [x] Applications analytics: line chart over time + doughnut chart for status breakdown
- [x] Integrate charts into Admin Dashboard Overview tab
- [x] Write unit tests for analytics API

## Contact Us Feature
- [x] Create contact_messages database table (id, userId, name, email, subject, message, status, createdAt, repliedAt, adminReply)
- [x] Create backend API endpoint for users to submit contact messages
- [x] Create backend API endpoint for admins to list and manage contact messages
- [x] Create backend API endpoint for admins to reply to contact messages
- [x] Build Contact Us page with form (name, email, subject, message)
- [x] Add Contact Us link to footer/navbar
- [x] Add Contact Messages tab to Admin Dashboard
- [x] Display contact messages list with status (new, read, replied)
- [x] Add reply functionality for admins
- [x] Send email notification to user when admin replies
- [x] Write unit tests for contact messages feature

## Contact Us Email Notification
- [x] Send email notification to user when admin replies to their contact message
- [x] Include original message and admin reply in the email
- [x] Write unit tests for email notification

## Contact Us Footer Link
- [x] Add Contact Us link to the footer section of the main/home page

## Browse Jobs Filter & Sorting Update
- [x] Remove min/max budget filter from Browse Jobs page
- [x] Update budget sorting to consider currency exchange rates (convert to HKD for comparison)

## Currency Filter for Browse Jobs
- [x] Update backend getAllJobs to support currency filtering
- [x] Add currency filter dropdown to Browse Jobs UI
- [x] Add currency badge to active filters display

## New Job Categories - Household & Care Services
- [x] Add Cleaning Services category with 8 subcategories
- [x] Add Domestic Helper category with 6 subcategories
- [x] Add Childcare Services category with 10 subcategories
- [x] Add Elderly & Family Care category with 6 subcategories
- [x] Add Household Support Services category with 5 subcategories
- [x] Add Pet & Home Care category with 4 subcategories

## Remove Emoji Icons from Category Names
- [x] Remove emoji from Cleaning Services category name
- [x] Remove emoji from Domestic Helper category name
- [x] Remove emoji from Childcare Services category name
- [x] Remove emoji from Elderly & Family Care category name
- [x] Remove emoji from Household Support Services category name
- [x] Remove emoji from Pet & Home Care category name

## New Job Category - Medical & Healthcare
- [x] Add Medical & Healthcare main category
- [x] Add 13 subcategories: Doctors & Physicians, Nursing & Midwifery, Allied Health Professionals, Clinical Support & Care, Mental Health Services, Dental Services, Pharmacy Services, Medical Research & Science, Health Informatics & Medical Technology, Medical Administration & Operations, Emergency & Pre-hospital Care, Home Care & Community Health, Medical Compliance & Quality

## Show Applicant Count on Browse Jobs
- [x] Update backend to include applicant count in job listings API
- [x] Update job card component to display applicant count

## UI/UX Improvements - Phase 1

- [x] Add Load More pagination to Browse Jobs page (instead of showing all jobs at once)
- [x] Enhance job cards with prominent budget display (blue highlighted section)
- [x] Add urgency badges (Closing Soon indicator) to job cards
- [x] Create engaging EmptyState component with SVG illustrations for applications, messages, saved jobs
- [x] Implement mobile hamburger menu navigation with slide-out drawer (Sheet component)
