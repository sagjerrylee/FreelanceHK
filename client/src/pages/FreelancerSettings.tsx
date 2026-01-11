import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Navbar from "@/components/Navbar";
import NotificationSettings from "@/components/NotificationSettings";
import { Link } from "wouter";
import { User, Settings, ArrowLeft } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const translations = {
  en: {
    title: "Settings",
    subtitle: "Manage your account and notification preferences",
    signInRequired: "Sign In Required",
    signInDesc: "Please sign in to access your settings.",
    signIn: "Sign In",
    backToDashboard: "Back to Dashboard",
  },
  "zh-TW": {
    title: "設置",
    subtitle: "管理您的帳戶和通知偏好",
    signInRequired: "需要登入",
    signInDesc: "請登入以訪問您的設置。",
    signIn: "登入",
    backToDashboard: "返回儀表板",
  },
  "zh-CN": {
    title: "设置",
    subtitle: "管理您的账户和通知偏好",
    signInRequired: "需要登录",
    signInDesc: "请登录以访问您的设置。",
    signIn: "登录",
    backToDashboard: "返回仪表板",
  },
};

export default function FreelancerSettings() {
  const { user, isAuthenticated, loading } = useAuth();
  const { language } = useLanguage();
  const t = translations[language];

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-8">
          <Skeleton className="h-10 w-64 mb-8" />
          <Skeleton className="h-96 w-full max-w-2xl" />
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
          <h1 className="text-2xl font-bold mb-2">{t.signInRequired}</h1>
          <p className="text-muted-foreground mb-6">{t.signInDesc}</p>
          <a href={getLoginUrl()}>
            <Button>{t.signIn}</Button>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
              <Settings className="w-8 h-8" />
              {t.title}
            </h1>
            <p className="text-muted-foreground">{t.subtitle}</p>
          </div>
          <Link href="/freelancer/dashboard">
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              {t.backToDashboard}
            </Button>
          </Link>
        </div>

        {/* Settings Content */}
        <div className="max-w-2xl">
          <NotificationSettings />
        </div>
      </div>
    </div>
  );
}
