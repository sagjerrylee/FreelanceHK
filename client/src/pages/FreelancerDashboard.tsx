import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Navbar from "@/components/Navbar";
import { Link } from "wouter";
import {
  User,
  Briefcase,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  ArrowRight,
  Edit,
  Search,
  Settings,
  Bookmark,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import JobRecommendations from "@/components/JobRecommendations";

export default function FreelancerDashboard() {
  const { user, isAuthenticated, loading } = useAuth();

  const { data: profile, isLoading: profileLoading } = trpc.freelancer.getMyProfile.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const { data: applications, isLoading: applicationsLoading } =
    trpc.application.myApplications.useQuery(undefined, {
      enabled: isAuthenticated && !!profile,
    });

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-8">
          <Skeleton className="h-10 w-64 mb-8" />
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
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
          <User className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Sign In Required</h1>
          <p className="text-muted-foreground mb-6">
            Please sign in to access your freelancer dashboard.
          </p>
          <a href={getLoginUrl()}>
            <Button>Sign In</Button>
          </a>
        </div>
      </div>
    );
  }

  if (!profile && !profileLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-16 text-center">
          <User className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Create Your Profile</h1>
          <p className="text-muted-foreground mb-6">
            Set up your freelancer profile to start applying for jobs.
          </p>
          <Link href="/freelancer/create-profile">
            <Button>Create Profile</Button>
          </Link>
        </div>
      </div>
    );
  }

  const totalApplications = applications?.length || 0;
  const pendingApplications =
    applications?.filter((a) => a.application.status === "pending").length || 0;
  const acceptedApplications =
    applications?.filter((a) => a.application.status === "accepted").length || 0;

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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Freelancer Dashboard</h1>
            <p className="text-muted-foreground">Manage your profile and applications</p>
          </div>
          <div className="flex gap-2">
            <Link href="/freelancer/settings">
              <Button variant="outline" size="icon" title="Settings">
                <Settings className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/freelancer/saved-jobs">
              <Button variant="outline" size="icon" title="Saved Jobs">
                <Bookmark className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/freelancer/create-profile">
              <Button variant="outline" className="gap-2">
                <Edit className="w-4 h-4" />
                Edit Profile
              </Button>
            </Link>
            <Link href="/jobs">
              <Button className="gap-2">
                <Search className="w-4 h-4" />
                Find Jobs
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Applications</p>
                  <p className="text-2xl font-bold">{totalApplications}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold">{pendingApplications}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Accepted</p>
                  <p className="text-2xl font-bold">{acceptedApplications}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Job Recommendations */}
        <div className="mb-8">
          <JobRecommendations limit={3} showViewAll={true} />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Profile Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Profile Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              {profileLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-16 w-16 rounded-full mx-auto" />
                  <Skeleton className="h-6 w-32 mx-auto" />
                  <Skeleton className="h-4 w-24 mx-auto" />
                </div>
              ) : profile ? (
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <User className="w-10 h-10 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-1">{user?.name || "Freelancer"}</h3>
                  <p className="text-muted-foreground mb-3">{profile.title || "Freelancer"}</p>
                  <Badge
                    variant={profile.availability === "available" ? "default" : "secondary"}
                    className="mb-4"
                  >
                    {profile.availability || "Available"}
                  </Badge>
                  {profile.skills && profile.skills.length > 0 && (
                    <div className="flex flex-wrap justify-center gap-1 mt-4">
                      {profile.skills.slice(0, 5).map(({ skill }) => (
                        <Badge key={skill.id} variant="outline" className="text-xs">
                          {skill.name}
                        </Badge>
                      ))}
                      {profile.skills.length > 5 && (
                        <Badge variant="outline" className="text-xs">
                          +{profile.skills.length - 5}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              ) : null}
            </CardContent>
          </Card>

          {/* Recent Applications */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5" />
                  Recent Applications
                </CardTitle>
                <Link href="/freelancer/applications">
                  <Button variant="ghost" size="sm" className="gap-1">
                    View All
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {applicationsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20" />
                  ))}
                </div>
              ) : applications && applications.length > 0 ? (
                <div className="space-y-4">
                  {applications.slice(0, 5).map(({ application, job, client }) => (
                    <Link key={application.id} href={`/jobs/${job.id}`}>
                      <div className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h4 className="font-medium">{job.title}</h4>
                            <Badge className={getStatusColor(application.status || "pending")}>
                              {application.status || "pending"}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {client.name || "Client"} •{" "}
                            {formatDistanceToNow(new Date(application.createdAt), {
                              addSuffix: true,
                            })}
                          </p>
                        </div>
                        {application.matchScore && (
                          <Badge variant="secondary" className="ml-2">
                            {application.matchScore}% match
                          </Badge>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No applications yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Start applying to jobs to see them here.
                  </p>
                  <Link href="/jobs">
                    <Button className="gap-2">
                      <Search className="w-4 h-4" />
                      Browse Jobs
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
