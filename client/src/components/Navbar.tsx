import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Link, useLocation } from "wouter";
import { 
  Briefcase, 
  User, 
  ChevronDown, 
  LogOut, 
  LayoutDashboard, 
  Menu, 
  MessageSquare, 
  Shield, 
  HelpCircle,
  Home,
  FileText,
  Bookmark,
  Bell,
  Settings,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";
import RoleSwitcher from "./RoleSwitcher";
import NotificationBell from "./NotificationBell";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [location, navigate] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t, language } = useLanguage();

  // Fetch unread message count
  const { data: unreadCount } = trpc.messaging.getUnreadCount.useQuery(undefined, {
    enabled: isAuthenticated && !!user?.userType,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const isActive = (path: string) => location === path;

  // Role-specific navigation links
  const getNavLinks = () => {
    if (!isAuthenticated || !user?.userType) {
      return [
        { href: "/jobs", labelKey: "nav.browseJobs" as const, icon: Briefcase },
        { href: "/freelancers", labelKey: "nav.findFreelancers" as const, icon: User },
      ];
    }
    if (user.userType === "freelancer") {
      return [{ href: "/jobs", labelKey: "nav.browseJobs" as const, icon: Briefcase }];
    }
    if (user.userType === "client") {
      return [{ href: "/freelancers", labelKey: "nav.findFreelancers" as const, icon: User }];
    }
    return [];
  };

  const navLinks = getNavLinks();

  // Mobile menu items
  const getMobileMenuItems = () => {
    const items: Array<{
      type?: "separator" | "header";
      href?: string;
      label?: string;
      icon?: any;
      badge?: string | number | null;
      onClick?: () => void;
      variant?: "destructive";
    }> = [];

    // Main navigation
    items.push({ type: "header", label: language === "en" ? "Navigation" : "導航" });
    items.push({ href: "/", label: language === "en" ? "Home" : "首頁", icon: Home });
    navLinks.forEach(link => {
      items.push({ href: link.href, label: t(link.labelKey), icon: link.icon });
    });

    if (isAuthenticated && user?.userType) {
      // Dashboard section
      items.push({ type: "separator" });
      items.push({ type: "header", label: language === "en" ? "Dashboard" : "控制台" });
      
      if (user.userType === "client") {
        items.push({ href: "/client/dashboard", label: t("nav.clientDashboard"), icon: LayoutDashboard });
      }
      if (user.userType === "freelancer") {
        items.push({ href: "/freelancer/dashboard", label: t("nav.freelancerDashboard"), icon: LayoutDashboard });
        items.push({ href: "/freelancer/applications", label: language === "en" ? "My Applications" : "我的申請", icon: FileText });
        items.push({ href: "/freelancer/saved-jobs", label: language === "en" ? "Saved Jobs" : "已儲存工作", icon: Bookmark });
        items.push({ href: "/freelancer/recommendations", label: language === "en" ? "Job Recommendations" : "工作推薦", icon: Briefcase });
        items.push({ href: "/freelancer/settings", label: language === "en" ? "Settings" : "設定", icon: Settings });
      }

      // Communication section
      items.push({ type: "separator" });
      items.push({ type: "header", label: language === "en" ? "Communication" : "通訊" });
      items.push({ 
        href: "/inbox", 
        label: t("nav.inbox"), 
        icon: MessageSquare,
        badge: unreadCount && unreadCount > 0 ? (unreadCount > 99 ? "99+" : unreadCount) : null
      });
      items.push({ href: "/notifications", label: language === "en" ? "Notifications" : "通知", icon: Bell });

      // Admin section
      if (user.role === "admin") {
        items.push({ type: "separator" });
        items.push({ type: "header", label: "Admin" });
        items.push({ href: "/admin", label: "Admin Dashboard", icon: Shield });
      }

      // Support section
      items.push({ type: "separator" });
      items.push({ type: "header", label: language === "en" ? "Support" : "支援" });
      items.push({ href: "/contact", label: language === "en" ? "Contact Us" : "聯絡我們", icon: HelpCircle });
    }

    return items;
  };

  const mobileMenuItems = getMobileMenuItems();

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-border">
      <div className="container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-xl text-foreground">FreelanceHK</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <Button
                  variant="ghost"
                  className={`text-sm font-medium ${
                    isActive(link.href)
                      ? "text-primary bg-primary/5"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t(link.labelKey)}
                </Button>
              </Link>
            ))}
          </div>

          {/* Auth Section */}
          <div className="hidden md:flex items-center gap-3">
            <LanguageSwitcher />
            {isAuthenticated && user?.userType && <RoleSwitcher />}
            {isAuthenticated && <NotificationBell />}
            {isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                    <span className="font-medium">{user.name || "User"}</span>
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  {user.userType === "client" && (
                    <Link href="/client/dashboard">
                      <DropdownMenuItem className="cursor-pointer">
                        <LayoutDashboard className="w-4 h-4 mr-2" />
                        {t("nav.clientDashboard")}
                      </DropdownMenuItem>
                    </Link>
                  )}
                  {user.userType === "freelancer" && (
                    <Link href="/freelancer/dashboard">
                      <DropdownMenuItem className="cursor-pointer">
                        <LayoutDashboard className="w-4 h-4 mr-2" />
                        {t("nav.freelancerDashboard")}
                      </DropdownMenuItem>
                    </Link>
                  )}
                  {!user.userType && (
                    <Link href="/select-role">
                      <DropdownMenuItem className="cursor-pointer">
                        <User className="w-4 h-4 mr-2" />
                        {t("nav.completeProfile")}
                      </DropdownMenuItem>
                    </Link>
                  )}
                  {user.userType && (
                    <Link href="/inbox">
                      <DropdownMenuItem className="cursor-pointer">
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center">
                            <MessageSquare className="w-4 h-4 mr-2" />
                            {t("nav.inbox")}
                          </div>
                          {unreadCount && unreadCount > 0 && (
                            <span className="ml-2 px-2 py-0.5 text-xs font-semibold bg-destructive text-destructive-foreground rounded-full min-w-[20px] text-center">
                              {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                          )}
                        </div>
                      </DropdownMenuItem>
                    </Link>
                  )}
                  {user.role === "admin" && (
                    <Link href="/admin">
                      <DropdownMenuItem className="cursor-pointer">
                        <Shield className="w-4 h-4 mr-2" />
                        Admin Dashboard
                      </DropdownMenuItem>
                    </Link>
                  )}
                  <Link href="/contact">
                    <DropdownMenuItem className="cursor-pointer">
                      <HelpCircle className="w-4 h-4 mr-2" />
                      Contact Us
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="cursor-pointer text-destructive focus:text-destructive"
                    onClick={() => logout()}
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    {t("nav.signOut")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <a href={getLoginUrl()}>
                  <Button variant="ghost" className="font-medium">
                    {t("nav.signIn")}
                  </Button>
                </a>
                <a href={getLoginUrl()}>
                  <Button className="font-medium">{t("nav.getStarted")}</Button>
                </a>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <LanguageSwitcher />
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative"
                >
                  <Menu className="w-5 h-5" />
                  {/* Mobile notification badge on menu button */}
                  {unreadCount && unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 text-[10px] font-bold bg-destructive text-destructive-foreground rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[350px] p-0">
                <SheetHeader className="p-4 border-b">
                  <SheetTitle className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                      <Briefcase className="w-4 h-4 text-primary-foreground" />
                    </div>
                    FreelanceHK
                  </SheetTitle>
                </SheetHeader>
                
                <div className="flex flex-col h-[calc(100vh-80px)]">
                  {/* User Info */}
                  {isAuthenticated && user && (
                    <div className="p-4 bg-muted/30 border-b">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{user.name || "User"}</p>
                          <p className="text-xs text-muted-foreground capitalize">
                            {user.userType || (language === "en" ? "No role selected" : "未選擇角色")}
                          </p>
                        </div>
                      </div>
                      {user.userType && (
                        <div className="mt-3">
                          <RoleSwitcher />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Menu Items */}
                  <div className="flex-1 overflow-y-auto py-2">
                    {mobileMenuItems.map((item, index) => {
                      if (item.type === "separator") {
                        return <div key={index} className="my-2 border-t border-border" />;
                      }
                      if (item.type === "header") {
                        return (
                          <div key={index} className="px-4 py-2">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                              {item.label}
                            </p>
                          </div>
                        );
                      }
                      const Icon = item.icon;
                      return (
                        <Link key={index} href={item.href!}>
                          <button
                            className={cn(
                              "w-full flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors",
                              isActive(item.href!) && "bg-primary/5 text-primary"
                            )}
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            <div className="flex items-center gap-3">
                              {Icon && <Icon className="w-5 h-5" />}
                              <span className="font-medium">{item.label}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              {item.badge && (
                                <span className="px-2 py-0.5 text-xs font-semibold bg-destructive text-destructive-foreground rounded-full">
                                  {item.badge}
                                </span>
                              )}
                              <ChevronRight className="w-4 h-4 text-muted-foreground" />
                            </div>
                          </button>
                        </Link>
                      );
                    })}
                  </div>

                  {/* Footer Actions */}
                  <div className="p-4 border-t bg-muted/30">
                    {isAuthenticated ? (
                      <Button
                        variant="outline"
                        className="w-full justify-center gap-2 text-destructive border-destructive/30 hover:bg-destructive/10"
                        onClick={() => {
                          logout();
                          setMobileMenuOpen(false);
                        }}
                      >
                        <LogOut className="w-4 h-4" />
                        {t("nav.signOut")}
                      </Button>
                    ) : (
                      <div className="flex flex-col gap-2">
                        <a href={getLoginUrl()} className="w-full">
                          <Button className="w-full" onClick={() => setMobileMenuOpen(false)}>
                            {t("nav.signIn")}
                          </Button>
                        </a>
                        <a href={getLoginUrl()} className="w-full">
                          <Button variant="outline" className="w-full" onClick={() => setMobileMenuOpen(false)}>
                            {t("nav.getStarted")}
                          </Button>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
