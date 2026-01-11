import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  Bell,
  BellOff,
  Mail,
  Smartphone,
  Settings2,
  Sparkles,
  MapPin,
  DollarSign,
  X,
  Save,
  Loader2,
  Briefcase,
  Bookmark,
  Clock,
  MessageSquare,
  FileText,
  Moon,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { jobCategories } from "@shared/jobCategories";
import { currencies } from "@shared/currencies";

const translations = {
  en: {
    title: "Notification Settings",
    description: "Customize how and when you receive notifications",
    
    // Section titles
    notificationTypes: "Notification Types",
    notificationTypesDesc: "Choose which notifications you want to receive",
    deliveryMethods: "Delivery Methods",
    deliveryMethodsDesc: "How you want to receive notifications",
    jobAlertFilters: "Job Alert Filters",
    jobAlertFiltersDesc: "Fine-tune your job recommendations",
    quietHours: "Quiet Hours",
    quietHoursDesc: "Pause notifications during specific hours",
    
    // Notification types
    jobRecommendations: "Job Recommendations",
    jobRecommendationsDesc: "New jobs matching your skills and preferences",
    savedJobAlerts: "Saved Job Status",
    savedJobAlertsDesc: "When saved jobs are closed or filled",
    savedJobExpiring: "Expiration Reminders",
    savedJobExpiringDesc: "Reminders before saved job deadlines",
    applicationUpdates: "Application Updates",
    applicationUpdatesDesc: "Status changes on your job applications",
    messageNotifications: "Messages",
    messageNotificationsDesc: "New messages from clients",
    
    // Delivery methods
    inAppNotifications: "In-App Notifications",
    inAppNotificationsDesc: "Show notifications in the app",
    emailNotifications: "Email Notifications",
    emailNotificationsDesc: "Send notifications to your email",
    
    // Alert frequency
    alertFrequency: "Alert Frequency",
    immediate: "Immediate",
    daily: "Daily Digest",
    weekly: "Weekly Digest",
    never: "Never",
    
    // Filters
    minMatchScore: "Minimum Match Score",
    minMatchScoreDesc: "Only notify for jobs with this match score or higher",
    preferredCategories: "Preferred Categories",
    preferredCategoriesDesc: "Only receive alerts for these job categories (leave empty for all)",
    preferredWorkTypes: "Preferred Work Types",
    preferredWorkTypesDesc: "Only receive alerts for these work arrangements",
    remote: "Remote",
    onsite: "On-site",
    hybrid: "Hybrid",
    minBudget: "Minimum Budget",
    minBudgetDesc: "Only notify for jobs with budget above this amount",
    currency: "Currency",
    
    // Quiet hours
    enableQuietHours: "Enable Quiet Hours",
    quietHoursTime: "Quiet Hours Time",
    startTime: "Start Time",
    endTime: "End Time",
    
    // Actions
    saveChanges: "Save Changes",
    saving: "Saving...",
    saved: "Settings saved successfully",
    error: "Failed to save settings",
    allCategories: "All Categories",
    selectCategories: "Select categories...",
  },
  "zh-TW": {
    title: "通知設置",
    description: "自定義您接收通知的方式和時間",
    
    notificationTypes: "通知類型",
    notificationTypesDesc: "選擇您想接收的通知",
    deliveryMethods: "發送方式",
    deliveryMethodsDesc: "您希望如何接收通知",
    jobAlertFilters: "工作提醒篩選",
    jobAlertFiltersDesc: "微調您的工作推薦",
    quietHours: "勿擾時段",
    quietHoursDesc: "在特定時段暫停通知",
    
    jobRecommendations: "工作推薦",
    jobRecommendationsDesc: "符合您技能和偏好的新工作",
    savedJobAlerts: "收藏工作狀態",
    savedJobAlertsDesc: "當收藏的工作關閉或已填補時",
    savedJobExpiring: "到期提醒",
    savedJobExpiringDesc: "收藏工作截止日期前的提醒",
    applicationUpdates: "申請更新",
    applicationUpdatesDesc: "您的工作申請狀態變更",
    messageNotifications: "訊息",
    messageNotificationsDesc: "來自客戶的新訊息",
    
    inAppNotifications: "應用內通知",
    inAppNotificationsDesc: "在應用中顯示通知",
    emailNotifications: "電子郵件通知",
    emailNotificationsDesc: "發送通知到您的電子郵件",
    
    alertFrequency: "提醒頻率",
    immediate: "即時",
    daily: "每日摘要",
    weekly: "每週摘要",
    never: "從不",
    
    minMatchScore: "最低匹配分數",
    minMatchScoreDesc: "只通知匹配分數達到此標準或更高的工作",
    preferredCategories: "偏好類別",
    preferredCategoriesDesc: "只接收這些工作類別的提醒（留空表示全部）",
    preferredWorkTypes: "偏好工作類型",
    preferredWorkTypesDesc: "只接收這些工作安排的提醒",
    remote: "遠程",
    onsite: "現場",
    hybrid: "混合",
    minBudget: "最低預算",
    minBudgetDesc: "只通知預算高於此金額的工作",
    currency: "貨幣",
    
    enableQuietHours: "啟用勿擾時段",
    quietHoursTime: "勿擾時段",
    startTime: "開始時間",
    endTime: "結束時間",
    
    saveChanges: "保存更改",
    saving: "保存中...",
    saved: "設置已成功保存",
    error: "保存設置失敗",
    allCategories: "所有類別",
    selectCategories: "選擇類別...",
  },
  "zh-CN": {
    title: "通知设置",
    description: "自定义您接收通知的方式和时间",
    
    notificationTypes: "通知类型",
    notificationTypesDesc: "选择您想接收的通知",
    deliveryMethods: "发送方式",
    deliveryMethodsDesc: "您希望如何接收通知",
    jobAlertFilters: "工作提醒筛选",
    jobAlertFiltersDesc: "微调您的工作推荐",
    quietHours: "勿扰时段",
    quietHoursDesc: "在特定时段暂停通知",
    
    jobRecommendations: "工作推荐",
    jobRecommendationsDesc: "符合您技能和偏好的新工作",
    savedJobAlerts: "收藏工作状态",
    savedJobAlertsDesc: "当收藏的工作关闭或已填补时",
    savedJobExpiring: "到期提醒",
    savedJobExpiringDesc: "收藏工作截止日期前的提醒",
    applicationUpdates: "申请更新",
    applicationUpdatesDesc: "您的工作申请状态变更",
    messageNotifications: "消息",
    messageNotificationsDesc: "来自客户的新消息",
    
    inAppNotifications: "应用内通知",
    inAppNotificationsDesc: "在应用中显示通知",
    emailNotifications: "电子邮件通知",
    emailNotificationsDesc: "发送通知到您的电子邮件",
    
    alertFrequency: "提醒频率",
    immediate: "即时",
    daily: "每日摘要",
    weekly: "每周摘要",
    never: "从不",
    
    minMatchScore: "最低匹配分数",
    minMatchScoreDesc: "只通知匹配分数达到此标准或更高的工作",
    preferredCategories: "偏好类别",
    preferredCategoriesDesc: "只接收这些工作类别的提醒（留空表示全部）",
    preferredWorkTypes: "偏好工作类型",
    preferredWorkTypesDesc: "只接收这些工作安排的提醒",
    remote: "远程",
    onsite: "现场",
    hybrid: "混合",
    minBudget: "最低预算",
    minBudgetDesc: "只通知预算高于此金额的工作",
    currency: "货币",
    
    enableQuietHours: "启用勿扰时段",
    quietHoursTime: "勿扰时段",
    startTime: "开始时间",
    endTime: "结束时间",
    
    saveChanges: "保存更改",
    saving: "保存中...",
    saved: "设置已成功保存",
    error: "保存设置失败",
    allCategories: "所有类别",
    selectCategories: "选择类别...",
  },
};

export default function NotificationSettings() {
  const { language } = useLanguage();
  const t = translations[language];
  
  const { data: prefs, isLoading } = trpc.notificationPreferences.get.useQuery();
  const updateMutation = trpc.notificationPreferences.update.useMutation({
    onSuccess: () => {
      toast.success(t.saved);
    },
    onError: () => {
      toast.error(t.error);
    },
  });

  // Notification type toggles
  const [jobRecommendations, setJobRecommendations] = useState(true);
  const [savedJobAlerts, setSavedJobAlerts] = useState(true);
  const [savedJobExpiring, setSavedJobExpiring] = useState(true);
  const [applicationUpdates, setApplicationUpdates] = useState(true);
  const [messageNotifications, setMessageNotifications] = useState(true);
  
  // Delivery methods
  const [inAppEnabled, setInAppEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);
  
  // Job alert filters
  const [alertFrequency, setAlertFrequency] = useState<"immediate" | "daily" | "weekly" | "never">("immediate");
  const [minMatchScore, setMinMatchScore] = useState(60);
  const [preferredCategories, setPreferredCategories] = useState<string[]>([]);
  const [preferredLocationTypes, setPreferredLocationTypes] = useState<string[]>([]);
  const [minBudget, setMinBudget] = useState("");
  const [budgetCurrency, setBudgetCurrency] = useState("HKD");
  
  // Quiet hours
  const [quietHoursEnabled, setQuietHoursEnabled] = useState(false);
  const [quietHoursStart, setQuietHoursStart] = useState("22:00");
  const [quietHoursEnd, setQuietHoursEnd] = useState("08:00");

  useEffect(() => {
    if (prefs) {
      setJobRecommendations(prefs.jobRecommendations === 1);
      setSavedJobAlerts(prefs.savedJobAlerts === 1);
      setSavedJobExpiring(prefs.savedJobExpiring === 1);
      setApplicationUpdates(prefs.applicationUpdates === 1);
      setMessageNotifications(prefs.messageNotifications === 1);
      setInAppEnabled(prefs.inAppEnabled === 1);
      setEmailEnabled(prefs.emailEnabled === 1);
      setAlertFrequency(prefs.alertFrequency as any || "immediate");
      setMinMatchScore(prefs.minMatchScore || 60);
      setPreferredCategories(prefs.preferredCategories || []);
      setPreferredLocationTypes(prefs.preferredLocationTypes || []);
      setMinBudget(prefs.minBudget || "");
      setBudgetCurrency(prefs.budgetCurrency || "HKD");
      setQuietHoursEnabled(prefs.quietHoursEnabled === 1);
      setQuietHoursStart(prefs.quietHoursStart || "22:00");
      setQuietHoursEnd(prefs.quietHoursEnd || "08:00");
    }
  }, [prefs]);

  const handleSave = () => {
    updateMutation.mutate({
      jobRecommendations: jobRecommendations ? 1 : 0,
      savedJobAlerts: savedJobAlerts ? 1 : 0,
      savedJobExpiring: savedJobExpiring ? 1 : 0,
      applicationUpdates: applicationUpdates ? 1 : 0,
      messageNotifications: messageNotifications ? 1 : 0,
      inAppEnabled: inAppEnabled ? 1 : 0,
      emailEnabled: emailEnabled ? 1 : 0,
      alertFrequency,
      minMatchScore,
      preferredCategories: preferredCategories.length > 0 ? preferredCategories : null,
      preferredLocationTypes: preferredLocationTypes.length > 0 ? preferredLocationTypes : null,
      minBudget: minBudget || null,
      budgetCurrency,
      quietHoursEnabled: quietHoursEnabled ? 1 : 0,
      quietHoursStart: quietHoursEnabled ? quietHoursStart : null,
      quietHoursEnd: quietHoursEnabled ? quietHoursEnd : null,
    });
  };

  const toggleCategory = (categoryId: string) => {
    setPreferredCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(c => c !== categoryId)
        : [...prev, categoryId]
    );
  };

  const toggleLocationType = (type: string) => {
    setPreferredLocationTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64 mt-2" />
          </CardHeader>
          <CardContent className="space-y-6">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Bell className="w-6 h-6" />
          {t.title}
        </h2>
        <p className="text-muted-foreground mt-1">{t.description}</p>
      </div>

      {/* Notification Types */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t.notificationTypes}</CardTitle>
          <CardDescription>{t.notificationTypesDesc}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Job Recommendations */}
          <div className="flex items-center justify-between py-2">
            <div className="flex items-start gap-3">
              <Briefcase className="w-5 h-5 mt-0.5 text-blue-500" />
              <div>
                <Label className="text-base font-medium">{t.jobRecommendations}</Label>
                <p className="text-sm text-muted-foreground">{t.jobRecommendationsDesc}</p>
              </div>
            </div>
            <Switch
              checked={jobRecommendations}
              onCheckedChange={setJobRecommendations}
            />
          </div>
          
          <Separator />
          
          {/* Saved Job Alerts */}
          <div className="flex items-center justify-between py-2">
            <div className="flex items-start gap-3">
              <Bookmark className="w-5 h-5 mt-0.5 text-amber-500" />
              <div>
                <Label className="text-base font-medium">{t.savedJobAlerts}</Label>
                <p className="text-sm text-muted-foreground">{t.savedJobAlertsDesc}</p>
              </div>
            </div>
            <Switch
              checked={savedJobAlerts}
              onCheckedChange={setSavedJobAlerts}
            />
          </div>
          
          <Separator />
          
          {/* Saved Job Expiring */}
          <div className="flex items-center justify-between py-2">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 mt-0.5 text-orange-500" />
              <div>
                <Label className="text-base font-medium">{t.savedJobExpiring}</Label>
                <p className="text-sm text-muted-foreground">{t.savedJobExpiringDesc}</p>
              </div>
            </div>
            <Switch
              checked={savedJobExpiring}
              onCheckedChange={setSavedJobExpiring}
            />
          </div>
          
          <Separator />
          
          {/* Application Updates */}
          <div className="flex items-center justify-between py-2">
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 mt-0.5 text-green-500" />
              <div>
                <Label className="text-base font-medium">{t.applicationUpdates}</Label>
                <p className="text-sm text-muted-foreground">{t.applicationUpdatesDesc}</p>
              </div>
            </div>
            <Switch
              checked={applicationUpdates}
              onCheckedChange={setApplicationUpdates}
            />
          </div>
          
          <Separator />
          
          {/* Message Notifications */}
          <div className="flex items-center justify-between py-2">
            <div className="flex items-start gap-3">
              <MessageSquare className="w-5 h-5 mt-0.5 text-purple-500" />
              <div>
                <Label className="text-base font-medium">{t.messageNotifications}</Label>
                <p className="text-sm text-muted-foreground">{t.messageNotificationsDesc}</p>
              </div>
            </div>
            <Switch
              checked={messageNotifications}
              onCheckedChange={setMessageNotifications}
            />
          </div>
        </CardContent>
      </Card>

      {/* Delivery Methods */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t.deliveryMethods}</CardTitle>
          <CardDescription>{t.deliveryMethodsDesc}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* In-App Notifications */}
          <div className="flex items-center justify-between py-2">
            <div className="flex items-start gap-3">
              <Smartphone className="w-5 h-5 mt-0.5 text-blue-500" />
              <div>
                <Label className="text-base font-medium">{t.inAppNotifications}</Label>
                <p className="text-sm text-muted-foreground">{t.inAppNotificationsDesc}</p>
              </div>
            </div>
            <Switch
              checked={inAppEnabled}
              onCheckedChange={setInAppEnabled}
            />
          </div>
          
          <Separator />
          
          {/* Email Notifications */}
          <div className="flex items-center justify-between py-2">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 mt-0.5 text-green-500" />
              <div>
                <Label className="text-base font-medium">{t.emailNotifications}</Label>
                <p className="text-sm text-muted-foreground">{t.emailNotificationsDesc}</p>
              </div>
            </div>
            <Switch
              checked={emailEnabled}
              onCheckedChange={setEmailEnabled}
            />
          </div>
        </CardContent>
      </Card>

      {/* Job Alert Filters */}
      {jobRecommendations && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t.jobAlertFilters}</CardTitle>
            <CardDescription>{t.jobAlertFiltersDesc}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Alert Frequency */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                {t.alertFrequency}
              </Label>
              <Select value={alertFrequency} onValueChange={(v) => setAlertFrequency(v as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="immediate">{t.immediate}</SelectItem>
                  <SelectItem value="daily">{t.daily}</SelectItem>
                  <SelectItem value="weekly">{t.weekly}</SelectItem>
                  <SelectItem value="never">{t.never}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Minimum Match Score */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                {t.minMatchScore}: {minMatchScore}%
              </Label>
              <p className="text-sm text-muted-foreground">{t.minMatchScoreDesc}</p>
              <Input
                type="range"
                min="0"
                max="100"
                step="5"
                value={minMatchScore}
                onChange={(e) => setMinMatchScore(Number(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>

            {/* Preferred Categories */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Settings2 className="w-4 h-4" />
                {t.preferredCategories}
              </Label>
              <p className="text-sm text-muted-foreground">{t.preferredCategoriesDesc}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {preferredCategories.length === 0 && (
                  <Badge variant="outline" className="text-muted-foreground">
                    {t.allCategories}
                  </Badge>
                )}
                {preferredCategories.map(catId => {
                  const cat = jobCategories.find((c: { id: string; name: string }) => c.id === catId);
                  return (
                    <Badge 
                      key={catId} 
                      variant="secondary"
                      className="gap-1 cursor-pointer hover:bg-destructive/20"
                      onClick={() => toggleCategory(catId)}
                    >
                      {cat?.name || catId}
                      <X className="w-3 h-3" />
                    </Badge>
                  );
                })}
              </div>
              <Select onValueChange={toggleCategory}>
                <SelectTrigger>
                  <SelectValue placeholder={t.selectCategories} />
                </SelectTrigger>
                <SelectContent>
                  {jobCategories.filter((c: { id: string; name: string }) => !preferredCategories.includes(c.id)).map((cat: { id: string; name: string }) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Preferred Work Types */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                {t.preferredWorkTypes}
              </Label>
              <p className="text-sm text-muted-foreground">{t.preferredWorkTypesDesc}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {["remote", "onsite", "hybrid"].map(type => (
                  <Badge
                    key={type}
                    variant={preferredLocationTypes.includes(type) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => toggleLocationType(type)}
                  >
                    {t[type as keyof typeof t]}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Minimum Budget */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                {t.minBudget}
              </Label>
              <p className="text-sm text-muted-foreground">{t.minBudgetDesc}</p>
              <div className="flex gap-2">
                <Select value={budgetCurrency} onValueChange={setBudgetCurrency}>
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {currencies.map((c: { code: string; name: string }) => (
                      <SelectItem key={c.code} value={c.code}>
                        {c.code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  placeholder="0"
                  value={minBudget}
                  onChange={(e) => setMinBudget(e.target.value)}
                  className="flex-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quiet Hours */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Moon className="w-5 h-5" />
            {t.quietHours}
          </CardTitle>
          <CardDescription>{t.quietHoursDesc}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <Label className="text-base font-medium">{t.enableQuietHours}</Label>
            <Switch
              checked={quietHoursEnabled}
              onCheckedChange={setQuietHoursEnabled}
            />
          </div>
          
          {quietHoursEnabled && (
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <Label>{t.startTime}</Label>
                <Input
                  type="time"
                  value={quietHoursStart}
                  onChange={(e) => setQuietHoursStart(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>{t.endTime}</Label>
                <Input
                  type="time"
                  value={quietHoursEnd}
                  onChange={(e) => setQuietHoursEnd(e.target.value)}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button 
          onClick={handleSave} 
          disabled={updateMutation.isPending}
          size="lg"
        >
          {updateMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {t.saving}
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              {t.saveChanges}
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
