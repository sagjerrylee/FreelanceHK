import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import Navbar from "@/components/Navbar";
import { Link, useParams, useLocation } from "wouter";
import {
  User,
  MapPin,
  DollarSign,
  ArrowLeft,
  ExternalLink,
  Briefcase,
  Star,
  MessageSquare,
  Send,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { jobCategories } from "@shared/jobCategories";

export default function FreelancerProfile() {
  const { id } = useParams<{ id: string }>();
  const freelancerId = parseInt(id || "0");
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { t } = useLanguage();

  const [messageDialogOpen, setMessageDialogOpen] = useState(false);
  const [messageText, setMessageText] = useState("");

  const { data: profile, isLoading } = trpc.freelancer.getProfile.useQuery({ id: freelancerId });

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

  const handleSendMessage = () => {
    if (!messageText.trim()) {
      toast.error("Please enter a message");
      return;
    }
    if (!profile?.user?.id) {
      toast.error("Unable to send message");
      return;
    }
    startConversationMutation.mutate({
      otherUserId: profile.user.id,
      initialMessage: messageText.trim(),
    });
  };

  const getProficiencyColor = (level: string | null) => {
    switch (level) {
      case "expert":
        return "bg-green-100 text-green-800 border-green-200";
      case "advanced":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "intermediate":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "beginner":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "";
    }
  };

  // Check if the current user can message this freelancer (must be authenticated and not viewing own profile)
  const canSendMessage = isAuthenticated && user && profile?.user?.id && user.id !== profile.user.id;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-8">
          <Skeleton className="h-8 w-32 mb-6" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-6">
                    <Skeleton className="w-20 h-20 rounded-full" />
                    <div>
                      <Skeleton className="h-6 w-48 mb-2" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-2/3" />
                </CardContent>
              </Card>
            </div>
            <Skeleton className="h-64" />
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-16 text-center">
          <User className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Profile Not Found</h1>
          <p className="text-muted-foreground mb-6">
            This freelancer profile may have been removed or is not available.
          </p>
          <Link href="/freelancers">
            <Button>Browse Freelancers</Button>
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
        <Link href="/freelancers">
          <Button variant="ghost" className="mb-6 gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Freelancers
          </Button>
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Header */}
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row items-start gap-6">
                  <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {profile.profilePicture ? (
                      <img
                        src={profile.profilePicture}
                        alt={profile.user?.name || "Freelancer"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-12 h-12 text-primary" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <h1 className="text-2xl font-bold text-foreground">
                        {profile.user?.name || "Freelancer"}
                      </h1>
                      <Badge
                        variant={profile.availability === "available" ? "default" : "secondary"}
                      >
                        {profile.availability || "Available"}
                      </Badge>
                    </div>
                    <p className="text-lg text-muted-foreground mb-4">
                      {profile.title || "Freelancer"}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                      {profile.hourlyRate && (
                        <span className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4" />
                          ${profile.hourlyRate}/hr
                        </span>
                      )}
                      {profile.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {profile.location}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Introduction */}
            {profile.introduction && (
              <Card>
                <CardHeader>
                  <CardTitle>About</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground whitespace-pre-wrap">{profile.introduction}</p>
                </CardContent>
              </Card>
            )}

            {/* Experience */}
            {profile.experience && (
              <Card>
                <CardHeader>
                  <CardTitle>Experience</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground whitespace-pre-wrap">{profile.experience}</p>
                </CardContent>
              </Card>
            )}

            {/* Skills */}
            {profile.skills && profile.skills.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Skills</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {profile.skills.map(({ skill, proficiencyLevel }) => (
                      <Badge
                        key={skill.id}
                        variant="outline"
                        className={`text-sm ${getProficiencyColor(proficiencyLevel)}`}
                      >
                        {skill.name}
                        <span className="ml-1 text-xs opacity-70">
                          ({proficiencyLevel || "intermediate"})
                        </span>
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Preferred Job Categories */}
            {profile.preferredJobCategories && profile.preferredJobCategories.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Preferred Job Categories</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {profile.preferredJobCategories.map((categoryId) => {
                      const category = jobCategories.find(c => c.id === categoryId);
                      if (!category) return null;
                      return (
                        <Badge
                          key={categoryId}
                          variant="secondary"
                          className="text-sm"
                        >
                          {category.name}
                        </Badge>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Send Message Card - Only show if user can message */}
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
                        {t('inbox.sendMessage')}
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg">
                      <DialogHeader>
                        <DialogTitle>{t('inbox.sendMessage')} to {profile.user?.name || "Freelancer"}</DialogTitle>
                        <DialogDescription>
                          Start a conversation with this freelancer.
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

            {/* Contact Card */}
            <Card>
              <CardHeader>
                <CardTitle>Contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Only show email to the freelancer themselves */}
                {profile.user?.email && user?.id === profile.user?.id && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Email</p>
                    <p className="font-medium">{profile.user.email}</p>
                  </div>
                )}
                {profile.portfolioUrl && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Portfolio</p>
                    <a
                      href={profile.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-primary hover:underline"
                    >
                      View Portfolio
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Skills</p>
                    <p className="font-semibold">{profile.skills?.length || 0} listed</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Star className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <p className="font-semibold capitalize">{profile.availability || "Available"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
