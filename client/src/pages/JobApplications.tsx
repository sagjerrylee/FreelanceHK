import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import { Link, useParams, useLocation } from "wouter";
import {
  ArrowLeft,
  User,
  Clock,
  DollarSign,
  FileText,
  CheckCircle,
  XCircle,
  Star,
  MessageSquare,
  Send,
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

export default function JobApplications() {
  const { id } = useParams<{ id: string }>();
  const jobId = parseInt(id || "0");
  const { user, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();

  const { data: job, isLoading: jobLoading } = trpc.job.get.useQuery({ id: jobId });
  const { data: applications, isLoading: applicationsLoading } =
    trpc.application.getForJob.useQuery({ jobId }, { enabled: isAuthenticated });

  const [messageDialogOpen, setMessageDialogOpen] = useState<number | null>(null);
  const [messageText, setMessageText] = useState("");

  const updateStatusMutation = trpc.application.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Application status updated");
      utils.application.getForJob.invalidate({ jobId });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const sendMessageMutation = trpc.application.sendMessage.useMutation({
    onSuccess: () => {
      toast.success("Message sent to applicant");
      utils.application.getForJob.invalidate({ jobId });
      setMessageDialogOpen(null);
      setMessageText("");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const startConversationMutation = trpc.messaging.startConversation.useMutation({
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSendMessage = (applicationId: number) => {
    if (!messageText.trim()) {
      toast.error("Please enter a message");
      return;
    }
    sendMessageMutation.mutate({
      applicationId,
      message: messageText,
    });
  };

  const handleStatusChange = (applicationId: number, status: string) => {
    updateStatusMutation.mutate({
      applicationId,
      status: status as any,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "reviewed":
        return "bg-blue-100 text-blue-800";
      case "shortlisted":
        return "bg-purple-100 text-purple-800";
      case "accepted":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading || jobLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-8">
          <Skeleton className="h-8 w-32 mb-6" />
          <Skeleton className="h-10 w-64 mb-8" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-40" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-16 text-center">
          <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Sign In Required</h1>
          <p className="text-muted-foreground mb-6">
            Please sign in to view applications.
          </p>
          <a href={getLoginUrl()}>
            <Button>Sign In</Button>
          </a>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-16 text-center">
          <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Job Not Found</h1>
          <p className="text-muted-foreground mb-6">
            This job may have been removed or you don't have access.
          </p>
          <Link href="/client/dashboard">
            <Button>Go to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8">
        {/* Back Button */}
        <Link href="/client/dashboard">
          <Button variant="ghost" className="mb-6 gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>
        </Link>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Applications</h1>
          <p className="text-muted-foreground">
            Reviewing applications for: <span className="font-medium">{job.job.title}</span>
          </p>
        </div>

        {/* Applications List */}
        {applicationsLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-40" />
            ))}
          </div>
        ) : applications && applications.length > 0 ? (
          <div className="space-y-4">
            {applications.map(({ application, freelancer, user: freelancerUser }) => (
              <Card key={application.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                    <div className="flex-1">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <User className="w-7 h-7 text-primary" />
                        </div>
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <Link href={`/freelancers/${freelancer.id}`}>
                              <h3 className="text-lg font-semibold text-foreground hover:text-primary transition-colors cursor-pointer">
                                {freelancerUser.name || "Freelancer"}
                              </h3>
                            </Link>
                            <Badge className={getStatusColor(application.status || "pending")}>
                              {application.status || "pending"}
                            </Badge>
                            {application.matchScore && (
                              <Badge variant="secondary" className="gap-1">
                                <Star className="w-3 h-3" />
                                {application.matchScore}% match
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {freelancer.title || "Freelancer"}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                        {application.proposedRate && (
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4" />
                            {application.proposedRateCurrency || 'HKD'} {application.proposedRate} proposed
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          Applied{" "}
                          {formatDistanceToNow(new Date(application.createdAt), {
                            addSuffix: true,
                          })}
                        </span>
                      </div>

                      {application.coverLetter && (
                        <div className="bg-muted/50 rounded-lg p-4 mb-3">
                          <p className="text-sm text-muted-foreground font-medium mb-2">
                            Cover Letter:
                          </p>
                          <p className="text-sm whitespace-pre-wrap">{application.coverLetter}</p>
                        </div>
                      )}

                      {application.clientMessage && (
                        <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                          <p className="text-sm text-primary font-medium mb-2 flex items-center gap-2">
                            <MessageSquare className="w-4 h-4" />
                            Your Message:
                          </p>
                          <p className="text-sm whitespace-pre-wrap">{application.clientMessage}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-3 lg:w-48">
                      <Select
                        value={application.status || "pending"}
                        onValueChange={(value) => handleStatusChange(application.id, value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Update status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="reviewed">Reviewed</SelectItem>
                          <SelectItem value="shortlisted">Shortlisted</SelectItem>
                          <SelectItem value="accepted">Accepted</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                      <Link href={`/freelancers/${freelancer.id}`}>
                        <Button variant="outline" className="w-full">
                          View Profile
                        </Button>
                      </Link>
                      <Dialog 
                        open={messageDialogOpen === application.id} 
                        onOpenChange={(open) => {
                          setMessageDialogOpen(open ? application.id : null);
                          if (!open) setMessageText(application.clientMessage || "");
                        }}
                      >
                        <DialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            className="w-full gap-2"
                            onClick={() => setMessageText(application.clientMessage || "")}
                          >
                            <MessageSquare className="w-4 h-4" />
                            {application.clientMessage ? "Edit Message" : "Send Message"}
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-lg">
                          <DialogHeader>
                            <DialogTitle>Message to {freelancerUser.name || "Freelancer"}</DialogTitle>
                            <DialogDescription>
                              Send a message to this applicant regarding their application.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <Textarea
                              placeholder="Write your message here..."
                              value={messageText}
                              onChange={(e) => setMessageText(e.target.value)}
                              rows={6}
                              maxLength={2000}
                              className="resize-none"
                            />
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-muted-foreground">
                                {messageText.length}/2000 characters
                              </span>
                              <Button 
                                onClick={() => handleSendMessage(application.id)}
                                disabled={sendMessageMutation.isPending || !messageText.trim()}
                                className="gap-2"
                              >
                                <Send className="w-4 h-4" />
                                {sendMessageMutation.isPending ? "Sending..." : "Send Message"}
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                      <Button 
                        variant="outline" 
                        className="w-full gap-2"
                        onClick={async () => {
                          try {
                            const result = await startConversationMutation.mutateAsync({
                              otherUserId: freelancerUser.id,
                              jobId: jobId,
                              applicationId: application.id,
                              initialMessage: `Hi! I'd like to discuss your application for "${job?.job?.title || 'this job'}".`,
                            });
                            setLocation("/inbox");
                          } catch (error) {
                            toast.error("Failed to start conversation");
                          }
                        }}
                        disabled={startConversationMutation.isPending}
                      >
                        <MessageSquare className="w-4 h-4" />
                        Chat
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="py-16 text-center">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No applications yet</h3>
              <p className="text-muted-foreground mb-4">
                Your job is live. Applications will appear here as freelancers apply.
              </p>
              <Link href={`/jobs/${jobId}`}>
                <Button variant="outline">View Job Posting</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
