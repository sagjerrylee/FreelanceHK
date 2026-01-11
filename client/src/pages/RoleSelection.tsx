import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Navbar from "@/components/Navbar";
import { Link, useLocation } from "wouter";
import { Briefcase, User, ArrowRight, CheckCircle } from "lucide-react";
import { useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

export default function RoleSelection() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const { t } = useLanguage();

  // Redirect if user already has a type
  useEffect(() => {
    if (user?.userType === "client") {
      setLocation("/client/dashboard");
    } else if (user?.userType === "freelancer") {
      setLocation("/freelancer/dashboard");
    }
  }, [user, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-16">
          <div className="max-w-3xl mx-auto">
            <div className="animate-pulse space-y-4 text-center">
              <div className="h-10 bg-muted rounded w-1/2 mx-auto" />
              <div className="h-6 bg-muted rounded w-2/3 mx-auto" />
            </div>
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
          <h1 className="text-2xl font-bold mb-2">{t("nav.signIn")}</h1>
          <p className="text-muted-foreground mb-6">
            {t("role.chooseHow")}
          </p>
          <a href={getLoginUrl()}>
            <Button>{t("nav.signIn")}</Button>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-16">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {t("role.welcome")}
            </h1>
            <p className="text-lg text-muted-foreground">
              {t("role.chooseHow")}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Client Option */}
            <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
              <Link href="/client/post-job">
                <CardHeader className="pb-4">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <Briefcase className="w-8 h-8 text-primary" />
                  </div>
                  <CardTitle className="text-2xl">{t("role.imClient")}</CardTitle>
                  <CardDescription className="text-base">
                    {t("role.clientDesc")}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    <li className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      {t("role.postJobsDesc")}
                    </li>
                    <li className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      {t("home.smartMatchingDesc")}
                    </li>
                    <li className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      {t("home.verifiedTalentDesc")}
                    </li>
                  </ul>
                  <Button className="w-full gap-2 group-hover:bg-primary/90">
                    {t("role.imClient")}
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </CardContent>
              </Link>
            </Card>

            {/* Freelancer Option */}
            <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
              <Link href="/freelancer/create-profile">
                <CardHeader className="pb-4">
                  <div className="w-16 h-16 rounded-2xl bg-accent flex items-center justify-center mb-4 group-hover:bg-accent/80 transition-colors">
                    <User className="w-8 h-8 text-accent-foreground" />
                  </div>
                  <CardTitle className="text-2xl">{t("role.imFreelancer")}</CardTitle>
                  <CardDescription className="text-base">
                    {t("role.freelancerDesc")}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    <li className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      {t("role.createProfileDesc")}
                    </li>
                    <li className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      {t("home.browseOpportunitiesDesc")}
                    </li>
                    <li className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      {t("home.applyGrowDesc")}
                    </li>
                  </ul>
                  <Button variant="outline" className="w-full gap-2 group-hover:bg-accent/10">
                    {t("role.imFreelancer")}
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </CardContent>
              </Link>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
