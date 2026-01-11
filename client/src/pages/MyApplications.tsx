import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import { Link } from "wouter";
import {
  ArrowLeft,
  Briefcase,
  Clock,
  DollarSign,
  MapPin,
  FileText,
  ArrowRight,
  MessageSquare,
  XCircle,
  Loader2,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function MyApplications() {
  const { user, isAuthenticated, loading } = useAuth();
  const utils = trpc.useUtils();
  
  const [withdrawingId, setWithdrawingId] = useState<number | null>(null);
  const [confirmWithdrawId, setConfirmWithdrawId] = useState<number | null>(null);

  const { data: applications, isLoading } = trpc.application.myApplications.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const withdrawMutation = trpc.application.withdraw.useMutation({
    onSuccess: () => {
      toast.success("Application Withdrawn", {
        description: "Your application has been successfully withdrawn.",
      });
      utils.application.myApplications.invalidate();
      setWithdrawingId(null);
      setConfirmWithdrawId(null);
    },
    onError: (error) => {
      toast.error("Error", {
        description: error.message || "Failed to withdraw application",
      });
      setWithdrawingId(null);
    },
  });

  const handleWithdraw = (applicationId: number) => {
    setWithdrawingId(applicationId);
    withdrawMutation.mutate({ applicationId });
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
      case "withdrawn":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending":
        return "Pending";
      case "reviewed":
        return "Reviewed";
      case "shortlisted":
        return "Shortlisted";
      case "accepted":
        return "Accepted";
      case "rejected":
        return "Rejected";
      case "withdrawn":
        return "Withdrawn";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-8">
          <Skeleton className="h-10 w-64 mb-8" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32" />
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
            Please sign in to view your applications.
          </p>
          <a href={getLoginUrl()}>
            <Button>Sign In</Button>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8">
        {/* Back Button */}
        <Link href="/freelancer/dashboard">
          <Button variant="ghost" className="mb-6 gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>
        </Link>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Applications</h1>
            <p className="text-muted-foreground">Track the status of your job applications</p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        ) : applications && applications.length > 0 ? (
          <div className="space-y-4">
            {applications.map(({ application, job, client }) => (
              <Card key={application.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <Link href={`/jobs/${job.id}`}>
                          <h3 className="text-xl font-semibold text-foreground hover:text-primary transition-colors cursor-pointer">
                            {job.title}
                          </h3>
                        </Link>
                        <Badge className={getStatusColor(application.status || "pending")}>
                          {getStatusLabel(application.status || "pending")}
                        </Badge>
                        {application.matchScore && (
                          <Badge variant="secondary">{application.matchScore}% match</Badge>
                        )}
                      </div>
                      <p className="text-muted-foreground mb-3">
                        Posted by {client.name || "Client"}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                        {job.budgetMin || job.budgetMax ? (
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4" />
                            {job.budgetMin && job.budgetMax
                              ? `$${job.budgetMin} - $${job.budgetMax}`
                              : job.budgetMin
                              ? `From $${job.budgetMin}`
                              : `Up to $${job.budgetMax}`}
                          </span>
                        ) : null}
                        {job.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {job.location}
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
                        <div className="bg-muted/50 rounded-lg p-4 mt-3">
                          <p className="text-sm text-muted-foreground font-medium mb-1">
                            Your Cover Letter:
                          </p>
                          <p className="text-sm line-clamp-2">{application.coverLetter}</p>
                        </div>
                      )}

                      {application.clientMessage && (
                        <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mt-3">
                          <p className="text-sm text-primary font-medium mb-2 flex items-center gap-2">
                            <MessageSquare className="w-4 h-4" />
                            Message from Client:
                          </p>
                          <p className="text-sm whitespace-pre-wrap">{application.clientMessage}</p>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {application.status === "pending" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => setConfirmWithdrawId(application.id)}
                          disabled={withdrawingId === application.id}
                        >
                          {withdrawingId === application.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <XCircle className="w-4 h-4" />
                          )}
                          Withdraw
                        </Button>
                      )}
                      <Link href={`/jobs/${job.id}`}>
                        <Button variant="outline" size="sm" className="gap-1">
                          View Job
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="py-16 text-center">
              <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No applications yet</h3>
              <p className="text-muted-foreground mb-4">
                Start applying to jobs to track your applications here.
              </p>
              <Link href="/jobs">
                <Button className="gap-2">
                  Browse Jobs
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Withdraw Confirmation Dialog */}
      <AlertDialog open={confirmWithdrawId !== null} onOpenChange={(open) => !open && setConfirmWithdrawId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Withdraw Application?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to withdraw this application? This action cannot be undone, 
              and you will need to submit a new application if you change your mind.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => confirmWithdrawId && handleWithdraw(confirmWithdrawId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Withdraw Application
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
