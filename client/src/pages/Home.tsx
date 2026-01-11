import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Navbar from "@/components/Navbar";
import { Link } from "wouter";
import {
  Briefcase,
  Users,
  Target,
  Shield,
  ArrowRight,
  Sparkles,
  Globe,
  Zap,
  Mail,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/10" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />

        <div className="container relative py-24 md:py-32">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              {t("home.badge")}
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-foreground tracking-tight mb-6">
              {t("home.title1")}{" "}
              <span className="text-primary">{t("home.title2")}</span>
              <br />
              {t("home.title3")}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              {t("home.description")}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {isAuthenticated ? (
                <>
                  {user?.userType === "client" ? (
                    <Link href="/client/dashboard">
                      <Button size="lg" className="gap-2 px-8">
                        {t("home.goToDashboard")}
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  ) : user?.userType === "freelancer" ? (
                    <Link href="/freelancer/dashboard">
                      <Button size="lg" className="gap-2 px-8">
                        {t("home.goToDashboard")}
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  ) : (
                    <Link href="/select-role">
                      <Button size="lg" className="gap-2 px-8">
                        {t("nav.completeProfile")}
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <a href={getLoginUrl()}>
                    <Button size="lg" className="gap-2 px-8">
                      {t("home.getStartedFree")}
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </a>
                  <Link href="/jobs">
                    <Button size="lg" variant="outline" className="gap-2 px-8">
                      {t("nav.browseJobs")}
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {t("home.whyChoose")}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("home.whyChooseDesc")}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Target className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{t("home.smartMatching")}</h3>
                <p className="text-muted-foreground">
                  {t("home.smartMatchingDesc")}
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{t("home.verifiedTalent")}</h3>
                <p className="text-muted-foreground">
                  {t("home.verifiedTalentDesc")}
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{t("home.securePlatform")}</h3>
                <p className="text-muted-foreground">
                  {t("home.securePlatformDesc")}
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Globe className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{t("home.globalReach")}</h3>
                <p className="text-muted-foreground">
                  {t("home.globalReachDesc")}
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{t("home.fastHiring")}</h3>
                <p className="text-muted-foreground">
                  {t("home.fastHiringDesc")}
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Briefcase className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{t("home.projectManagement")}</h3>
                <p className="text-muted-foreground">
                  {t("home.projectManagementDesc")}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {t("home.howItWorks")}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("home.howItWorksDesc")}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 max-w-5xl mx-auto">
            {/* For Clients */}
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                {t("home.forClients")}
              </div>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">
                    1
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t("home.postYourJob")}</h4>
                    <p className="text-muted-foreground text-sm">
                      {t("home.postYourJobDesc")}
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">
                    2
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t("home.reviewMatches")}</h4>
                    <p className="text-muted-foreground text-sm">
                      {t("home.reviewMatchesDesc")}
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">
                    3
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t("home.hireCollaborate")}</h4>
                    <p className="text-muted-foreground text-sm">
                      {t("home.hireCollaborateDesc")}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* For Freelancers */}
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-accent-foreground text-sm font-medium mb-6">
                {t("home.forFreelancers")}
              </div>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center text-sm font-semibold">
                    1
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t("home.createProfile")}</h4>
                    <p className="text-muted-foreground text-sm">
                      {t("home.createProfileDesc")}
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center text-sm font-semibold">
                    2
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t("home.browseOpportunities")}</h4>
                    <p className="text-muted-foreground text-sm">
                      {t("home.browseOpportunitiesDesc")}
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center text-sm font-semibold">
                    3
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t("home.applyGrow")}</h4>
                    <p className="text-muted-foreground text-sm">
                      {t("home.applyGrowDesc")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {t("home.readyToStart")}
            </h2>
            <p className="text-lg opacity-90 mb-8">
              {t("home.readyToStartDesc")}
            </p>
            {!isAuthenticated && (
              <a href={getLoginUrl()}>
                <Button
                  size="lg"
                  variant="secondary"
                  className="gap-2 px-8 bg-white text-primary hover:bg-white/90"
                >
                  {t("home.createFreeAccount")}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-muted/30 border-t border-border">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Briefcase className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-semibold text-foreground">FreelanceHK</span>
            </div>
            <div className="flex items-center gap-6">
              <Link href="/contact" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                <Mail className="w-4 h-4" />
                {t("nav.contactUs")}
              </Link>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} FreelanceHK. {t("home.allRightsReserved")}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
