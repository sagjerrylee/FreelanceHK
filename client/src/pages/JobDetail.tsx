import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import Navbar from "@/components/Navbar";
import { Link, useParams, useLocation } from "wouter";
import {
  MapPin,
  Clock,
  DollarSign,
  Calendar,
  ArrowLeft,
  User,
  Send,
  CheckCircle,
  Star,
  Briefcase,
  MessageSquare,
  Pencil,
  XCircle,
  Loader2,
} from "lucide-react";
import { useState } from "react";
import { formatDistanceToNow, format } from "date-fns";
import { toast } from "sonner";
import { currencies, DEFAULT_CURRENCY } from "@shared/currencies";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/contexts/LanguageContext";
import { AICoverLetterAssistant } from "@/components/AICoverLetterAssistant";
import SaveJobButton from "@/components/SaveJobButton";

export default function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const jobId = parseInt(id || "0");
  const { user, isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const [, setLocation] = useLocation();
  const { t, language } = useLanguage();

  const { data: jobData, isLoading } = trpc.job.get.useQuery({ id: jobId });
  const { data: matchedFreelancers } = trpc.job.getMatchedFreelancers.useQuery({ jobId });
  const { data: hasApplied } = trpc.application.hasApplied.useQuery(
    { jobId },
    { enabled: isAuthenticated && user?.userType === "freelancer" }
  );

  const [applyDialogOpen, setApplyDialogOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [proposedRate, setProposedRate] = useState("");
  const [proposedRateCurrency, setProposedRateCurrency] = useState(DEFAULT_CURRENCY);
  const [messageDialogOpen, setMessageDialogOpen] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [withdrawDialogOpen, setWithdrawDialogOpen] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  
  const COVER_LETTER_MAX_LENGTH = 1000;

  // Get application details if user has applied
  const { data: myApplication } = trpc.application.getMyApplicationForJob.useQuery(
    { jobId },
    { enabled: isAuthenticated && user?.userType === "freelancer" && hasApplied === true }
  );

  const applyMutation = trpc.application.submit.useMutation({
    onSuccess: (data) => {
      toast.success(`Application submitted! Match score: ${data.matchScore}%`);
      setApplyDialogOpen(false);
      utils.application.hasApplied.invalidate({ jobId });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const withdrawMutation = trpc.application.withdraw.useMutation({
    onSuccess: () => {
      toast.success("Application withdrawn successfully");
      setWithdrawDialogOpen(false);
      setIsWithdrawing(false);
      utils.application.hasApplied.invalidate({ jobId });
      utils.application.getMyApplicationForJob.invalidate({ jobId });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to withdraw application");
      setIsWithdrawing(false);
    },
  });

  const handleWithdraw = () => {
    if (myApplication?.id) {
      setIsWithdrawing(true);
      withdrawMutation.mutate({ applicationId: myApplication.id });
    }
  };

  const startConversationMutation = trpc.messaging.startConversation.useMutation({
    onSuccess: () => {
      toast.success(t('inbox.messageSent'));
      setMessageDialogOpen(false);
      setMessageText("");
      setLocation("/inbox");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleApply = () => {
    if (coverLetter.length > COVER_LETTER_MAX_LENGTH) {
      toast.error(language === "zh-TW" ? `求職信不能超過${COVER_LETTER_MAX_LENGTH}個字符` : language === "zh-CN" ? `求职信不能超过${COVER_LETTER_MAX_LENGTH}个字符` : `Cover letter cannot exceed ${COVER_LETTER_MAX_LENGTH} characters`);
      return;
    }
    applyMutation.mutate({
      jobId,
      coverLetter,
      proposedRate,
      proposedRateCurrency,
    });
  };

  const handleSendMessage = () => {
    if (!messageText.trim()) {
      toast.error("Please enter a message");
      return;
    }
    if (!jobData?.client?.id) {
      toast.error("Unable to send message");
      return;
    }
    startConversationMutation.mutate({
      otherUserId: jobData.client.id,
      jobId: jobId,
      initialMessage: messageText.trim(),
    });
  };

  const formatBudget = (min?: string | null, max?: string | null, type?: string | null) => {
    if (!min && !max) return "Budget negotiable";
    const suffix = type === "hourly" ? "/hr" : "";
    if (min && max) return `$${min} - $${max}${suffix}`;
    if (min) return `From $${min}${suffix}`;
    if (max) return `Up to $${max}${suffix}`;
    return "Budget negotiable";
  };

  // Check if the current user can message the client (must be authenticated freelancer and not viewing own job)
  const canSendMessage = isAuthenticated && user && jobData?.client?.id && user.id !== jobData.client.id && user.userType === "freelancer";

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-8">
          <Skeleton className="h-8 w-32 mb-6" />
          <Skeleton className="h-10 w-2/3 mb-4" />
          <Skeleton className="h-6 w-1/3 mb-8" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-48" />
              <Skeleton className="h-32" />
            </div>
            <Skeleton className="h-64" />
          </div>
        </div>
      </div>
    );
  }

  if (!jobData) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-16 text-center">
          <Briefcase className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Job Not Found</h1>
          <p className="text-muted-foreground mb-6">
            This job may have been removed or is no longer available.
          </p>
          <Link href="/jobs">
            <Button>Browse All Jobs</Button>
          </Link>
        </div>
      </div>
    );
  }

  const { job, client, skills } = jobData;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8">
        {/* Back Button */}
        <Link href="/jobs">
          <Button variant="ghost" className="mb-6 gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Jobs
          </Button>
        </Link>

        {/* Job Header */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge variant="secondary">{job.locationType || "Remote"}</Badge>
            <Badge 
              className={
                job.status === "open" ? "bg-green-100 text-green-800" :
                job.status === "closed" ? "bg-yellow-100 text-yellow-800" :
                job.status === "cancelled" ? "bg-red-100 text-red-800" :
                job.status === "in_progress" ? "bg-blue-100 text-blue-800" :
                "bg-gray-100 text-gray-800"
              }
            >
              {job.status === "open" ? (language === "zh-TW" ? "開放中" : language === "zh-CN" ? "开放中" : "Open") :
               job.status === "closed" ? (language === "zh-TW" ? "已關閉" : language === "zh-CN" ? "已关闭" : "Closed") :
               job.status === "cancelled" ? (language === "zh-TW" ? "已取消" : language === "zh-CN" ? "已取消" : "Cancelled") :
               job.status === "in_progress" ? (language === "zh-TW" ? "進行中" : language === "zh-CN" ? "进行中" : "In Progress") :
               job.status}
            </Badge>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            {job.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
            <span className="flex items-center gap-1">
              <User className="w-4 h-4" />
              Posted by {client.name || "Client"}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
            </span>
          </div>
          {/* Edit button for job owner */}
          {isAuthenticated && user?.id === job.clientId && (
            <div className="mt-4">
              <Link href={`/client/jobs/${job.id}/edit`}>
                <Button variant="outline" className="gap-2">
                  <Pencil className="w-4 h-4" />
                  {language === "zh-TW" ? "編輯職位" : language === "zh-CN" ? "编辑职位" : "Edit Job"}
                </Button>
              </Link>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <Card>
              <CardHeader>
                <CardTitle>Job Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground whitespace-pre-wrap">{job.description}</p>
              </CardContent>
            </Card>

            {/* Requirements */}
            {job.requirements && (
              <Card>
                <CardHeader>
                  <CardTitle>Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground whitespace-pre-wrap">{job.requirements}</p>
                </CardContent>
              </Card>
            )}

            {/* Skills */}
            {skills.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Required Skills</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {skills.map(({ skill, importance }) => (
                      <Badge
                        key={skill.id}
                        variant={importance === "required" ? "default" : "outline"}
                        className="text-sm"
                      >
                        {skill.name}
                        {importance !== "required" && (
                          <span className="ml-1 text-xs opacity-70">({importance})</span>
                        )}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Matched Freelancers (for clients) */}
            {user?.userType === "client" && matchedFreelancers && matchedFreelancers.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-500" />
                    Matched Freelancers
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {matchedFreelancers.slice(0, 5).map((match) => (
                      <Link key={match.profile.id} href={`/freelancers/${match.profile.id}`}>
                        <div className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <User className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">{match.user.name || "Freelancer"}</p>
                              <p className="text-sm text-muted-foreground">
                                {match.profile.title || "Freelancer"}
                              </p>
                            </div>
                          </div>
                          <Badge variant="secondary" className="text-sm">
                            {(match as any).matchPercentage || 0}% match
                          </Badge>
                        </div>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Job Details Card */}
            <Card>
              <CardHeader>
                <CardTitle>Job Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Budget</p>
                    <p className="font-semibold">
                      {formatBudget(job.budgetMin, job.budgetMax, job.budgetType)}
                    </p>
                  </div>
                </div>

                {job.location && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Location</p>
                      <p className="font-semibold">{job.location}</p>
                    </div>
                  </div>
                )}

                {job.duration && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Clock className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Duration</p>
                      <p className="font-semibold">{job.duration}</p>
                    </div>
                  </div>
                )}

                {(job.timeframeStart || job.timeframeEnd) && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Timeframe</p>
                      <p className="font-semibold">
                        {job.timeframeStart && format(new Date(job.timeframeStart), "MMM d, yyyy")}
                        {job.timeframeStart && job.timeframeEnd && " - "}
                        {job.timeframeEnd && format(new Date(job.timeframeEnd), "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Message Client Card - Only show for freelancers */}
            {canSendMessage && (
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    {t('inbox.sendMessage')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Dialog open={messageDialogOpen} onOpenChange={setMessageDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="w-full gap-2">
                        <MessageSquare className="w-4 h-4" />
                        {t('inbox.sendMessage')} to {client.name || "Client"}
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg">
                      <DialogHeader>
                        <DialogTitle>{t('inbox.sendMessage')} to {client.name || "Client"}</DialogTitle>
                        <DialogDescription>
                          Ask questions about this job or introduce yourself to the client.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <Textarea
                          placeholder={t('inbox.typeMessage')}
                          value={messageText}
                          onChange={(e) => setMessageText(e.target.value)}
                          rows={6}
                          maxLength={2000}
                          className="resize-none"
                        />
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">
                            {messageText.length}/2000
                          </span>
                          <Button 
                            onClick={handleSendMessage}
                            disabled={startConversationMutation.isPending || !messageText.trim()}
                            className="gap-2"
                          >
                            <Send className="w-4 h-4" />
                            {startConversationMutation.isPending ? "Sending..." : t('inbox.send')}
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            )}

            {/* Apply Button */}
            {job.status === "open" && (
              <Card>
                <CardContent className="pt-6 space-y-3">
                  {/* Save Job Button */}
                  {isAuthenticated && user?.userType === "freelancer" && (
                    <SaveJobButton jobId={jobId} variant="button" className="w-full" />
                  )}
                  
                  {!isAuthenticated ? (
                    <a href={getLoginUrl()} className="block">
                      <Button className="w-full gap-2">
                        Sign In to Apply
                        <Send className="w-4 h-4" />
                      </Button>
                    </a>
                  ) : user?.userType === "freelancer" ? (
                    hasApplied ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-green-800 dark:text-green-200">Application Submitted</p>
                            {myApplication && (
                              <p className="text-xs text-green-600 dark:text-green-400">
                                Status: {myApplication.status ? myApplication.status.charAt(0).toUpperCase() + myApplication.status.slice(1) : 'Pending'}
                                {myApplication.matchScore && ` • ${myApplication.matchScore}% match`}
                              </p>
                            )}
                          </div>
                        </div>
                        {myApplication?.status === "pending" && (
                          <Button
                            variant="outline"
                            className="w-full gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => setWithdrawDialogOpen(true)}
                          >
                            <XCircle className="w-4 h-4" />
                            Withdraw Application
                          </Button>
                        )}
                        <Link href="/freelancer/applications">
                          <Button variant="ghost" className="w-full gap-2 text-muted-foreground">
                            View All Applications
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      <Dialog open={applyDialogOpen} onOpenChange={setApplyDialogOpen}>
                        <DialogTrigger asChild>
                          <Button className="w-full gap-2">
                            Apply Now
                            <Send className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-lg w-full">
                          <DialogHeader>
                            <DialogTitle>Apply for this Job</DialogTitle>
                            <DialogDescription>
                              Submit your application for "{job.title}"
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <Label htmlFor="coverLetter">
                                    {language === "zh-TW" ? "求職信" : language === "zh-CN" ? "求职信" : "Cover Letter"}
                                  </Label>
                                  <AICoverLetterAssistant
                                    jobTitle={job.title}
                                    jobDescription={job.description}
                                    jobRequirements={job.requirements || undefined}
                                    requiredSkills={skills?.map(({ skill }) => skill.name)}
                                    currentCoverLetter={coverLetter}
                                    onApply={setCoverLetter}
                                    maxLength={COVER_LETTER_MAX_LENGTH}
                                  />
                                </div>
                                <span className={`text-xs ${coverLetter.length > COVER_LETTER_MAX_LENGTH ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
                                  {coverLetter.length}/{COVER_LETTER_MAX_LENGTH}
                                </span>
                              </div>
                              <Textarea
                                id="coverLetter"
                                placeholder={language === "zh-TW" ? "介紹自己並說明為什麼您是合適的人選..." : language === "zh-CN" ? "介绍自己并说明为什么您是合适的人选..." : "Introduce yourself and explain why you're a great fit..."}
                                value={coverLetter}
                                onChange={(e) => setCoverLetter(e.target.value)}
                                rows={6}
                                maxLength={COVER_LETTER_MAX_LENGTH}
                                className={`w-full min-h-[150px] resize-none ${coverLetter.length > COVER_LETTER_MAX_LENGTH ? 'border-destructive' : ''}`}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="proposedRate">
                                {language === "zh-TW" ? "建議價格" : language === "zh-CN" ? "建议价格" : "Proposed Rate"}
                              </Label>
                              <div className="flex gap-2">
                                <Select value={proposedRateCurrency} onValueChange={setProposedRateCurrency}>
                                  <SelectTrigger className="w-[120px]">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {currencies.map((curr) => (
                                      <SelectItem key={curr.code} value={curr.code}>
                                        {curr.code} ({curr.symbol})
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <Input
                                  id="proposedRate"
                                  type="number"
                                  placeholder={language === "zh-TW" ? "例如：50" : language === "zh-CN" ? "例如：50" : "e.g., 50"}
                                  value={proposedRate}
                                  onChange={(e) => setProposedRate(e.target.value)}
                                  className="flex-1"
                                />
                              </div>
                            </div>
                          </div>
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              onClick={() => setApplyDialogOpen(false)}
                            >
                              Cancel
                            </Button>
                            <Button
                              onClick={handleApply}
                              disabled={applyMutation.isPending}
                            >
                              {applyMutation.isPending ? "Submitting..." : "Submit Application"}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )
                  ) : user?.userType === "client" ? (
                    <p className="text-center text-sm text-muted-foreground">
                      You are viewing as a client
                    </p>
                  ) : (
                    <Link href="/select-role">
                      <Button className="w-full" variant="outline">
                        Complete Profile to Apply
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Withdraw Application Dialog */}
      <AlertDialog open={withdrawDialogOpen} onOpenChange={setWithdrawDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Withdraw Application?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to withdraw your application for "{job?.title}"? 
              This action cannot be undone and you will need to submit a new application if you change your mind.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isWithdrawing}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleWithdraw}
              disabled={isWithdrawing}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isWithdrawing ? "Withdrawing..." : "Withdraw Application"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
