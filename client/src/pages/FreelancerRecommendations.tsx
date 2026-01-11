import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import Navbar from "@/components/Navbar";
import { Link } from "wouter";
import {
  Sparkles,
  MapPin,
  DollarSign,
  ArrowRight,
  Clock,
  CheckCircle2,
  TrendingUp,
  Filter,
  SortAsc,
  Search,
  X,
  User,
  ArrowLeft,
  Briefcase,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useLanguage } from "@/contexts/LanguageContext";
import { jobCategories } from "@shared/jobCategories";
import SaveJobButton from "@/components/SaveJobButton";

const translations = {
  en: {
    title: "Job Recommendations",
    subtitle: "Personalized job matches based on your skills and preferences",
    backToDashboard: "Back to Dashboard",
    signInRequired: "Sign In Required",
    signInDesc: "Please sign in to view your job recommendations.",
    signIn: "Sign In",
    noRecommendations: "No recommendations yet",
    noRecommendationsDesc: "We'll notify you when jobs matching your skills are posted. Make sure your profile is complete with relevant skills.",
    browseJobs: "Browse All Jobs",
    filters: "Filters",
    clearFilters: "Clear Filters",
    sortBy: "Sort By",
    matchScoreHigh: "Match Score (High to Low)",
    matchScoreLow: "Match Score (Low to High)",
    dateNewest: "Date Posted (Newest)",
    dateOldest: "Date Posted (Oldest)",
    budgetHigh: "Budget (High to Low)",
    budgetLow: "Budget (Low to High)",
    category: "Category",
    allCategories: "All Categories",
    workType: "Work Type",
    allWorkTypes: "All Work Types",
    remote: "Remote",
    onsite: "On-site",
    hybrid: "Hybrid",
    minMatchScore: "Min Match Score",
    anyScore: "Any Score",
    minBudget: "Min Budget",
    maxBudget: "Max Budget",
    matchScore: "Match",
    viewJob: "View Job",
    whyMatch: "Why this matches you",
    applied: "Applied",
    new: "New",
    postedAgo: "Posted",
    showing: "Showing",
    of: "of",
    recommendations: "recommendations",
    loadMore: "Load More",
    searchPlaceholder: "Search job titles...",
  },
  "zh-TW": {
    title: "工作推薦",
    subtitle: "根據您的技能和偏好匹配的個性化工作",
    backToDashboard: "返回儀表板",
    signInRequired: "需要登入",
    signInDesc: "請登入以查看您的工作推薦。",
    signIn: "登入",
    noRecommendations: "暫無推薦",
    noRecommendationsDesc: "當有符合您技能的工作發佈時，我們會通知您。請確保您的個人資料包含相關技能。",
    browseJobs: "瀏覽所有工作",
    filters: "篩選",
    clearFilters: "清除篩選",
    sortBy: "排序",
    matchScoreHigh: "匹配度（高到低）",
    matchScoreLow: "匹配度（低到高）",
    dateNewest: "發佈日期（最新）",
    dateOldest: "發佈日期（最舊）",
    budgetHigh: "預算（高到低）",
    budgetLow: "預算（低到高）",
    category: "類別",
    allCategories: "所有類別",
    workType: "工作類型",
    allWorkTypes: "所有類型",
    remote: "遠程",
    onsite: "現場",
    hybrid: "混合",
    minMatchScore: "最低匹配分數",
    anyScore: "任何分數",
    minBudget: "最低預算",
    maxBudget: "最高預算",
    matchScore: "匹配度",
    viewJob: "查看工作",
    whyMatch: "為什麼適合您",
    applied: "已申請",
    new: "新",
    postedAgo: "發佈於",
    showing: "顯示",
    of: "/",
    recommendations: "條推薦",
    loadMore: "載入更多",
    searchPlaceholder: "搜索工作標題...",
  },
  "zh-CN": {
    title: "工作推荐",
    subtitle: "根据您的技能和偏好匹配的个性化工作",
    backToDashboard: "返回仪表板",
    signInRequired: "需要登录",
    signInDesc: "请登录以查看您的工作推荐。",
    signIn: "登录",
    noRecommendations: "暂无推荐",
    noRecommendationsDesc: "当有符合您技能的工作发布时，我们会通知您。请确保您的个人资料包含相关技能。",
    browseJobs: "浏览所有工作",
    filters: "筛选",
    clearFilters: "清除筛选",
    sortBy: "排序",
    matchScoreHigh: "匹配度（高到低）",
    matchScoreLow: "匹配度（低到高）",
    dateNewest: "发布日期（最新）",
    dateOldest: "发布日期（最旧）",
    budgetHigh: "预算（高到低）",
    budgetLow: "预算（低到高）",
    category: "类别",
    allCategories: "所有类别",
    workType: "工作类型",
    allWorkTypes: "所有类型",
    remote: "远程",
    onsite: "现场",
    hybrid: "混合",
    minMatchScore: "最低匹配分数",
    anyScore: "任何分数",
    minBudget: "最低预算",
    maxBudget: "最高预算",
    matchScore: "匹配度",
    viewJob: "查看工作",
    whyMatch: "为什么适合您",
    applied: "已申请",
    new: "新",
    postedAgo: "发布于",
    showing: "显示",
    of: "/",
    recommendations: "条推荐",
    loadMore: "加载更多",
    searchPlaceholder: "搜索工作标题...",
  },
};

type SortOption = "matchScoreHigh" | "matchScoreLow" | "dateNewest" | "dateOldest" | "budgetHigh" | "budgetLow";

export default function FreelancerRecommendations() {
  const { user, isAuthenticated, loading } = useAuth();
  const { language } = useLanguage();
  const t = translations[language];

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedWorkType, setSelectedWorkType] = useState<string>("all");
  const [minMatchScore, setMinMatchScore] = useState<string>("0");
  const [minBudget, setMinBudget] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("matchScoreHigh");
  const [displayCount, setDisplayCount] = useState(20);

  const { data: recommendations, isLoading } = trpc.recommendations.list.useQuery();
  const markClickedMutation = trpc.recommendations.markClicked.useMutation();

  const handleJobClick = (recommendationId: number) => {
    markClickedMutation.mutate({ recommendationId });
  };

  // Filter and sort recommendations
  const filteredAndSortedRecommendations = useMemo(() => {
    if (!recommendations) return [];

    let filtered = recommendations.filter(({ recommendation, job }) => {
      // Search filter
      if (searchQuery && !job.title.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }

      // Category filter
      if (selectedCategory !== "all" && job.category !== selectedCategory) {
        return false;
      }

      // Work type filter
      if (selectedWorkType !== "all" && job.locationType !== selectedWorkType) {
        return false;
      }

      // Match score filter
      if (minMatchScore !== "0" && recommendation.matchScore < parseInt(minMatchScore)) {
        return false;
      }

      // Budget filters
      const jobMaxBudget = job.budgetMax ? parseFloat(job.budgetMax) : 0;
      if (minBudget && jobMaxBudget < parseFloat(minBudget)) {
        return false;
      }
      if (maxBudget && job.budgetMin && parseFloat(job.budgetMin) > parseFloat(maxBudget)) {
        return false;
      }

      return true;
    });

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "matchScoreHigh":
          return b.recommendation.matchScore - a.recommendation.matchScore;
        case "matchScoreLow":
          return a.recommendation.matchScore - b.recommendation.matchScore;
        case "dateNewest":
          return new Date(b.job.createdAt).getTime() - new Date(a.job.createdAt).getTime();
        case "dateOldest":
          return new Date(a.job.createdAt).getTime() - new Date(b.job.createdAt).getTime();
        case "budgetHigh":
          const bMax = b.job.budgetMax ? parseFloat(b.job.budgetMax) : 0;
          const aMax = a.job.budgetMax ? parseFloat(a.job.budgetMax) : 0;
          return bMax - aMax;
        case "budgetLow":
          const aMin = a.job.budgetMin ? parseFloat(a.job.budgetMin) : 0;
          const bMin = b.job.budgetMin ? parseFloat(b.job.budgetMin) : 0;
          return aMin - bMin;
        default:
          return 0;
      }
    });

    return filtered;
  }, [recommendations, searchQuery, selectedCategory, selectedWorkType, minMatchScore, minBudget, maxBudget, sortBy]);

  const displayedRecommendations = filteredAndSortedRecommendations.slice(0, displayCount);
  const hasMore = displayCount < filteredAndSortedRecommendations.length;

  const activeFiltersCount = [
    selectedCategory !== "all",
    selectedWorkType !== "all",
    minMatchScore !== "0",
    minBudget !== "",
    maxBudget !== "",
  ].filter(Boolean).length;

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedWorkType("all");
    setMinMatchScore("0");
    setMinBudget("");
    setMaxBudget("");
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return "bg-green-100 text-green-800 border-green-200";
    if (score >= 60) return "bg-blue-100 text-blue-800 border-blue-200";
    if (score >= 40) return "bg-yellow-100 text-yellow-800 border-yellow-200";
    return "bg-gray-100 text-gray-800 border-gray-200";
  };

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
              <Skeleton key={i} className="h-40 w-full" />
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
              <Sparkles className="w-8 h-8 text-primary" />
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

        {/* Search and Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Sort */}
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
            <SelectTrigger className="w-full sm:w-[220px]">
              <SortAsc className="w-4 h-4 mr-2" />
              <SelectValue placeholder={t.sortBy} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="matchScoreHigh">{t.matchScoreHigh}</SelectItem>
              <SelectItem value="matchScoreLow">{t.matchScoreLow}</SelectItem>
              <SelectItem value="dateNewest">{t.dateNewest}</SelectItem>
              <SelectItem value="dateOldest">{t.dateOldest}</SelectItem>
              <SelectItem value="budgetHigh">{t.budgetHigh}</SelectItem>
              <SelectItem value="budgetLow">{t.budgetLow}</SelectItem>
            </SelectContent>
          </Select>

          {/* Filters Sheet (Mobile-friendly) */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Filter className="w-4 h-4" />
                {t.filters}
                {activeFiltersCount > 0 && (
                  <Badge variant="secondary" className="ml-1">
                    {activeFiltersCount}
                  </Badge>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <Filter className="w-5 h-5" />
                  {t.filters}
                </SheetTitle>
                <SheetDescription>
                  {activeFiltersCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearFilters}
                      className="gap-1 text-destructive hover:text-destructive"
                    >
                      <X className="w-4 h-4" />
                      {t.clearFilters}
                    </Button>
                  )}
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-6 mt-6">
                {/* Category Filter */}
                <div className="space-y-2">
                  <Label>{t.category}</Label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder={t.allCategories} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t.allCategories}</SelectItem>
                      {jobCategories.map((cat: { id: string; name: string }) => (
                        <SelectItem key={cat.id} value={cat.name}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Work Type Filter */}
                <div className="space-y-2">
                  <Label>{t.workType}</Label>
                  <Select value={selectedWorkType} onValueChange={setSelectedWorkType}>
                    <SelectTrigger>
                      <SelectValue placeholder={t.allWorkTypes} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t.allWorkTypes}</SelectItem>
                      <SelectItem value="remote">{t.remote}</SelectItem>
                      <SelectItem value="onsite">{t.onsite}</SelectItem>
                      <SelectItem value="hybrid">{t.hybrid}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Min Match Score Filter */}
                <div className="space-y-2">
                  <Label>{t.minMatchScore}: {minMatchScore}%</Label>
                  <Input
                    type="range"
                    min="0"
                    max="100"
                    step="10"
                    value={minMatchScore}
                    onChange={(e) => setMinMatchScore(e.target.value)}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{t.anyScore}</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>

                {/* Budget Range Filter */}
                <div className="space-y-2">
                  <Label>{t.minBudget}</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={minBudget}
                    onChange={(e) => setMinBudget(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>{t.maxBudget}</Label>
                  <Input
                    type="number"
                    placeholder="∞"
                    value={maxBudget}
                    onChange={(e) => setMaxBudget(e.target.value)}
                  />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {/* Results Count */}
        {!isLoading && recommendations && recommendations.length > 0 && (
          <p className="text-sm text-muted-foreground mb-4">
            {t.showing} {displayedRecommendations.length} {t.of} {filteredAndSortedRecommendations.length} {t.recommendations}
          </p>
        )}

        {/* Recommendations List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-4" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : displayedRecommendations.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Sparkles className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">{t.noRecommendations}</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                {t.noRecommendationsDesc}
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
            {displayedRecommendations.map(({ recommendation, job, client }) => {
              const isNew = new Date(recommendation.createdAt).getTime() > Date.now() - 24 * 60 * 60 * 1000;

              return (
                <Link
                  key={recommendation.id}
                  href={`/jobs/${job.id}`}
                  onClick={() => handleJobClick(recommendation.id)}
                >
                  <Card className="hover:border-primary/50 hover:shadow-md transition-all cursor-pointer group">
                    <CardContent className="p-6">
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          {/* Title and badges */}
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                              {job.title}
                            </h3>
                            {isNew && (
                              <Badge variant="secondary" className="bg-primary/10 text-primary">
                                {t.new}
                              </Badge>
                            )}
                            {recommendation.isApplied === 1 && (
                              <Badge variant="outline" className="text-green-600 border-green-200 gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                {t.applied}
                              </Badge>
                            )}
                          </div>

                          {/* Client and category */}
                          <p className="text-muted-foreground mb-3">
                            {client.name} • {job.category}
                          </p>

                          {/* Job details */}
                          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                            {job.location && (
                              <span className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                {job.location}
                              </span>
                            )}
                            {job.locationType && (
                              <Badge variant="outline" className="capitalize">
                                {job.locationType === "remote" ? t.remote : job.locationType === "onsite" ? t.onsite : t.hybrid}
                              </Badge>
                            )}
                            <span className="flex items-center gap-1">
                              <DollarSign className="w-4 h-4" />
                              {formatBudget(job.budgetMin, job.budgetMax, job.currency)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {t.postedAgo} {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
                            </span>
                          </div>

                          {/* Match reasons */}
                          {recommendation.matchReasons && recommendation.matchReasons.length > 0 && (
                            <div className="pt-3 border-t">
                              <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                                <TrendingUp className="w-3 h-3" />
                                {t.whyMatch}:
                              </p>
                              <div className="flex flex-wrap gap-1">
                                {recommendation.matchReasons.map((reason, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs font-normal">
                                    {reason}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Match score and action */}
                        <div className="flex lg:flex-col items-center lg:items-end gap-3">
                          <Badge className={`${getMatchScoreColor(recommendation.matchScore)} border text-base px-3 py-1`}>
                            {t.matchScore}: {recommendation.matchScore}%
                          </Badge>
                          <div className="flex items-center gap-2">
                            <SaveJobButton jobId={job.id} variant="icon" />
                            <Button variant="outline" size="sm" className="gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                              {t.viewJob}
                              <ArrowRight className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}

            {/* Load More */}
            {hasMore && (
              <div className="text-center pt-4">
                <Button
                  variant="outline"
                  onClick={() => setDisplayCount((prev) => prev + 20)}
                  className="gap-2"
                >
                  {t.loadMore}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
