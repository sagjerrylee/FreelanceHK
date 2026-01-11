import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import Navbar from "@/components/Navbar";
import { Link } from "wouter";
import {
  Bookmark,
  BookmarkX,
  MapPin,
  DollarSign,
  ArrowRight,
  Clock,
  Search,
  User,
  ArrowLeft,
  Briefcase,
  SortAsc,
  Trash2,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";

const translations = {
  en: {
    title: "Saved Jobs",
    subtitle: "Jobs you've bookmarked for later review",
    backToDashboard: "Back to Dashboard",
    signInRequired: "Sign In Required",
    signInDesc: "Please sign in to view your saved jobs.",
    signIn: "Sign In",
    noSavedJobs: "No saved jobs yet",
    noSavedJobsDesc: "When you find interesting jobs, click the bookmark icon to save them here for later.",
    browseJobs: "Browse Jobs",
    viewJob: "View Job",
    postedAgo: "Posted",
    savedAgo: "Saved",
    remove: "Remove",
    removeConfirmTitle: "Remove saved job?",
    removeConfirmDesc: "This job will be removed from your saved list.",
    cancel: "Cancel",
    removed: "Job removed from saved list",
    searchPlaceholder: "Search saved jobs...",
    sortBy: "Sort By",
    savedNewest: "Recently Saved",
    savedOldest: "Oldest Saved",
    postedNewest: "Recently Posted",
    budgetHigh: "Budget (High to Low)",
    showing: "Showing",
    of: "of",
    savedJobs: "saved jobs",
    jobClosed: "Closed",
  },
  "zh-TW": {
    title: "已保存的工作",
    subtitle: "您收藏以便稍後查看的工作",
    backToDashboard: "返回儀表板",
    signInRequired: "需要登入",
    signInDesc: "請登入以查看您保存的工作。",
    signIn: "登入",
    noSavedJobs: "暫無保存的工作",
    noSavedJobsDesc: "當您發現感興趣的工作時，點擊書籤圖標將其保存在這裡以便稍後查看。",
    browseJobs: "瀏覽工作",
    viewJob: "查看工作",
    postedAgo: "發佈於",
    savedAgo: "保存於",
    remove: "移除",
    removeConfirmTitle: "移除保存的工作？",
    removeConfirmDesc: "此工作將從您的保存列表中移除。",
    cancel: "取消",
    removed: "工作已從保存列表中移除",
    searchPlaceholder: "搜索保存的工作...",
    sortBy: "排序",
    savedNewest: "最近保存",
    savedOldest: "最早保存",
    postedNewest: "最近發佈",
    budgetHigh: "預算（高到低）",
    showing: "顯示",
    of: "/",
    savedJobs: "個保存的工作",
    jobClosed: "已關閉",
  },
  "zh-CN": {
    title: "已保存的工作",
    subtitle: "您收藏以便稍后查看的工作",
    backToDashboard: "返回仪表板",
    signInRequired: "需要登录",
    signInDesc: "请登录以查看您保存的工作。",
    signIn: "登录",
    noSavedJobs: "暂无保存的工作",
    noSavedJobsDesc: "当您发现感兴趣的工作时，点击书签图标将其保存在这里以便稍后查看。",
    browseJobs: "浏览工作",
    viewJob: "查看工作",
    postedAgo: "发布于",
    savedAgo: "保存于",
    remove: "移除",
    removeConfirmTitle: "移除保存的工作？",
    removeConfirmDesc: "此工作将从您的保存列表中移除。",
    cancel: "取消",
    removed: "工作已从保存列表中移除",
    searchPlaceholder: "搜索保存的工作...",
    sortBy: "排序",
    savedNewest: "最近保存",
    savedOldest: "最早保存",
    postedNewest: "最近发布",
    budgetHigh: "预算（高到低）",
    showing: "显示",
    of: "/",
    savedJobs: "个保存的工作",
    jobClosed: "已关闭",
  },
};

type SortOption = "savedNewest" | "savedOldest" | "postedNewest" | "budgetHigh";

export default function SavedJobs() {
  const { user, isAuthenticated, loading } = useAuth();
  const { language } = useLanguage();
  const t = translations[language];
  const utils = trpc.useUtils();

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("savedNewest");

  const { data: savedJobs, isLoading } = trpc.savedJobs.list.useQuery();
  
  const unsaveMutation = trpc.savedJobs.unsave.useMutation({
    onSuccess: () => {
      utils.savedJobs.list.invalidate();
      utils.savedJobs.savedIds.invalidate();
      toast.success(t.removed);
    },
  });

  const filteredAndSortedJobs = useMemo(() => {
    if (!savedJobs) return [];

    let filtered = savedJobs.filter(({ job }) => {
      if (searchQuery && !job.title.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "savedNewest":
          return new Date(b.savedJob.createdAt).getTime() - new Date(a.savedJob.createdAt).getTime();
        case "savedOldest":
          return new Date(a.savedJob.createdAt).getTime() - new Date(b.savedJob.createdAt).getTime();
        case "postedNewest":
          return new Date(b.job.createdAt).getTime() - new Date(a.job.createdAt).getTime();
        case "budgetHigh":
          const bMax = b.job.budgetMax ? parseFloat(b.job.budgetMax) : 0;
          const aMax = a.job.budgetMax ? parseFloat(a.job.budgetMax) : 0;
          return bMax - aMax;
        default:
          return 0;
      }
    });

    return filtered;
  }, [savedJobs, searchQuery, sortBy]);

  const formatBudget = (min: string | null, max: string | null, currency: string | null) => {
    const curr = currency || "HKD";
    if (min && max) {
      return `${curr} ${Number(min).toLocaleString()} - ${Number(max).toLocaleString()}`;
    }
    if (min) return `${curr} ${Number(min).toLocaleString()}+`;
    if (max) return `Up to ${curr} ${Number(max).toLocaleString()}`;
    return "Negotiable";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-8">
          <Skeleton className="h-10 w-64 mb-2" />
          <Skeleton className="h-5 w-96 mb-8" />
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-32 w-full" />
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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
              <Bookmark className="w-8 h-8 text-primary" />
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

        {/* Search and Sort Bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SortAsc className="w-4 h-4 mr-2" />
              <SelectValue placeholder={t.sortBy} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="savedNewest">{t.savedNewest}</SelectItem>
              <SelectItem value="savedOldest">{t.savedOldest}</SelectItem>
              <SelectItem value="postedNewest">{t.postedNewest}</SelectItem>
              <SelectItem value="budgetHigh">{t.budgetHigh}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Results Count */}
        {!isLoading && savedJobs && savedJobs.length > 0 && (
          <p className="text-sm text-muted-foreground mb-4">
            {t.showing} {filteredAndSortedJobs.length} {t.of} {savedJobs.length} {t.savedJobs}
          </p>
        )}

        {/* Saved Jobs List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-4" />
                  <Skeleton className="h-4 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredAndSortedJobs.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Bookmark className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">{t.noSavedJobs}</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                {t.noSavedJobsDesc}
              </p>
              <Link href="/jobs">
                <Button className="gap-2">
                  <Briefcase className="w-4 h-4" />
                  {t.browseJobs}
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredAndSortedJobs.map(({ savedJob, job, client }) => {
              const isClosed = job.status === "closed";

              return (
                <Card key={savedJob.id} className={`group ${isClosed ? "opacity-60" : ""}`}>
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        {/* Title and badges */}
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <Link href={`/jobs/${job.id}`}>
                            <h3 className="text-lg font-semibold text-foreground hover:text-primary transition-colors cursor-pointer">
                              {job.title}
                            </h3>
                          </Link>
                          {isClosed && (
                            <Badge variant="secondary" className="bg-red-100 text-red-800">
                              {t.jobClosed}
                            </Badge>
                          )}
                        </div>

                        {/* Client and category */}
                        <p className="text-muted-foreground mb-3">
                          {client.name} • {job.category}
                        </p>

                        {/* Job details */}
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                          {job.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {job.location}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4" />
                            {formatBudget(job.budgetMin, job.budgetMax, job.currency)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {t.postedAgo} {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
                          </span>
                          <span className="flex items-center gap-1 text-primary">
                            <Bookmark className="w-4 h-4" />
                            {t.savedAgo} {formatDistanceToNow(new Date(savedJob.createdAt), { addSuffix: true })}
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <Link href={`/jobs/${job.id}`}>
                          <Button variant="outline" size="sm" className="gap-1">
                            {t.viewJob}
                            <ArrowRight className="w-4 h-4" />
                          </Button>
                        </Link>
                        
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <BookmarkX className="w-5 h-5" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>{t.removeConfirmTitle}</AlertDialogTitle>
                              <AlertDialogDescription>
                                {t.removeConfirmDesc}
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>{t.cancel}</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => unsaveMutation.mutate({ jobId: job.id })}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                {t.remove}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
