import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Navbar from "@/components/Navbar";
import { Link } from "wouter";
import {
  Bell,
  BellOff,
  Check,
  CheckCheck,
  Briefcase,
  Clock,
  XCircle,
  MessageSquare,
  Star,
  Info,
  Trash2,
  ArrowLeft,
  Settings,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useLanguage } from "@/contexts/LanguageContext";
import { useState } from "react";

const translations = {
  en: {
    title: "Notifications",
    subtitle: "Stay updated on your jobs and applications",
    all: "All",
    unread: "Unread",
    jobs: "Jobs",
    messages: "Messages",
    noNotifications: "No notifications yet",
    noNotificationsDesc: "When you receive notifications about saved jobs, applications, or messages, they'll appear here.",
    markAllRead: "Mark all as read",
    delete: "Delete",
    back: "Back",
    settings: "Notification Settings",
    savedJobClosed: "Saved Job Closed",
    savedJobExpiring: "Expiring Soon",
    jobRecommendation: "Job Recommendation",
    applicationStatus: "Application Update",
    newMessage: "New Message",
    system: "System",
  },
  "zh-TW": {
    title: "通知",
    subtitle: "隨時掌握您的工作和申請狀態",
    all: "全部",
    unread: "未讀",
    jobs: "工作",
    messages: "訊息",
    noNotifications: "還沒有通知",
    noNotificationsDesc: "當您收到關於已儲存工作、申請或訊息的通知時，它們會顯示在這裡。",
    markAllRead: "全部標為已讀",
    delete: "刪除",
    back: "返回",
    settings: "通知設定",
    savedJobClosed: "已儲存工作已關閉",
    savedJobExpiring: "即將到期",
    jobRecommendation: "工作推薦",
    applicationStatus: "申請更新",
    newMessage: "新訊息",
    system: "系統",
  },
  "zh-CN": {
    title: "通知",
    subtitle: "随时掌握您的工作和申请状态",
    all: "全部",
    unread: "未读",
    jobs: "工作",
    messages: "消息",
    noNotifications: "还没有通知",
    noNotificationsDesc: "当您收到关于已保存工作、申请或消息的通知时，它们会显示在这里。",
    markAllRead: "全部标为已读",
    delete: "删除",
    back: "返回",
    settings: "通知设置",
    savedJobClosed: "已保存工作已关闭",
    savedJobExpiring: "即将到期",
    jobRecommendation: "工作推荐",
    applicationStatus: "申请更新",
    newMessage: "新消息",
    system: "系统",
  },
};

const getNotificationIcon = (type: string) => {
  switch (type) {
    case "saved_job_closed":
      return <XCircle className="w-5 h-5 text-red-500" />;
    case "saved_job_filled":
      return <Check className="w-5 h-5 text-orange-500" />;
    case "saved_job_expiring":
      return <Clock className="w-5 h-5 text-yellow-500" />;
    case "job_recommendation":
      return <Star className="w-5 h-5 text-primary" />;
    case "application_status":
      return <Briefcase className="w-5 h-5 text-green-500" />;
    case "new_message":
      return <MessageSquare className="w-5 h-5 text-blue-500" />;
    default:
      return <Info className="w-5 h-5 text-muted-foreground" />;
  }
};

const getNotificationTypeLabel = (type: string, t: typeof translations.en) => {
  switch (type) {
    case "saved_job_closed":
    case "saved_job_filled":
      return t.savedJobClosed;
    case "saved_job_expiring":
      return t.savedJobExpiring;
    case "job_recommendation":
      return t.jobRecommendation;
    case "application_status":
      return t.applicationStatus;
    case "new_message":
      return t.newMessage;
    default:
      return t.system;
  }
};

export default function NotificationCenter() {
  const { user, isAuthenticated, loading } = useAuth();
  const { language } = useLanguage();
  const t = translations[language as keyof typeof translations] || translations.en;
  const utils = trpc.useUtils();
  const [activeTab, setActiveTab] = useState("all");

  const { data: notifications = [], isLoading } = trpc.notifications.list.useQuery(
    { limit: 100, includeRead: true }
  );

  const { data: unreadCount = 0 } = trpc.notifications.unreadCount.useQuery();

  const markAsReadMutation = trpc.notifications.markAsRead.useMutation({
    onSuccess: () => {
      utils.notifications.unreadCount.invalidate();
      utils.notifications.list.invalidate();
    },
  });

  const markAllAsReadMutation = trpc.notifications.markAllAsRead.useMutation({
    onSuccess: () => {
      utils.notifications.unreadCount.invalidate();
      utils.notifications.list.invalidate();
    },
  });

  const deleteMutation = trpc.notifications.delete.useMutation({
    onSuccess: () => {
      utils.notifications.unreadCount.invalidate();
      utils.notifications.list.invalidate();
    },
  });

  // Filter notifications based on active tab
  const filteredNotifications = notifications.filter((n) => {
    if (activeTab === "unread") return n.isRead === 0;
    if (activeTab === "jobs") return ["saved_job_closed", "saved_job_filled", "saved_job_expiring", "job_recommendation"].includes(n.type);
    if (activeTab === "messages") return n.type === "new_message";
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-8">
          <Skeleton className="h-10 w-64 mb-4" />
          <Skeleton className="h-6 w-96 mb-8" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24" />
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
          <Bell className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Sign In Required</h1>
          <p className="text-muted-foreground mb-6">
            Please sign in to view your notifications.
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
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href={user?.userType === "freelancer" ? "/freelancer/dashboard" : "/client/dashboard"}>
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold text-foreground">{t.title}</h1>
                {unreadCount > 0 && (
                  <Badge variant="destructive">{unreadCount}</Badge>
                )}
              </div>
              <p className="text-muted-foreground">{t.subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => markAllAsReadMutation.mutate()}
                disabled={markAllAsReadMutation.isPending}
                className="gap-2"
              >
                <CheckCheck className="w-4 h-4" />
                {t.markAllRead}
              </Button>
            )}
            <Link href="/freelancer/settings">
              <Button variant="outline" size="icon" title={t.settings}>
                <Settings className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList>
            <TabsTrigger value="all">{t.all}</TabsTrigger>
            <TabsTrigger value="unread" className="gap-2">
              {t.unread}
              {unreadCount > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {unreadCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="jobs">{t.jobs}</TabsTrigger>
            <TabsTrigger value="messages">{t.messages}</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Notifications List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <Skeleton className="w-10 h-10 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-5 w-48 mb-2" />
                      <Skeleton className="h-4 w-full mb-1" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredNotifications.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <BellOff className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">{t.noNotifications}</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                {t.noNotificationsDesc}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredNotifications.map((notification) => (
              <Card
                key={notification.id}
                className={`transition-all hover:shadow-md ${
                  notification.isRead === 0 ? "border-primary/30 bg-primary/5" : ""
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{notification.title}</h4>
                        {notification.isRead === 0 && (
                          <Badge variant="secondary" className="text-xs">
                            New
                          </Badge>
                        )}
                      </div>
                      <p className="text-muted-foreground text-sm mb-2">
                        {notification.message}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>{getNotificationTypeLabel(notification.type, t)}</span>
                        <span>•</span>
                        <span>
                          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {notification.link && (
                        <Link href={notification.link}>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              if (notification.isRead === 0) {
                                markAsReadMutation.mutate({ notificationId: notification.id });
                              }
                            }}
                          >
                            View
                          </Button>
                        </Link>
                      )}
                      {notification.isRead === 0 && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => markAsReadMutation.mutate({ notificationId: notification.id })}
                          title="Mark as read"
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() => deleteMutation.mutate({ notificationId: notification.id })}
                        title={t.delete}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
