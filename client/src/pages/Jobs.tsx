import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import { Link } from "wouter";
import {
  Search,
  MapPin,
  Clock,
  DollarSign,
  Briefcase,
  Calendar,
  ArrowRight,
  Filter,
  SlidersHorizontal,
  X,
  User,
  ChevronRight,
  ExternalLink,
  Users,
  AlertTriangle,
  Timer,
  Loader2,
} from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { formatDistanceToNow } from "date-fns";
import { useLanguage } from "@/contexts/LanguageContext";
import { jobCategories, getCategoryName, getSubCategoryName, type JobCategory } from "@shared/jobCategories";
import SaveJobButton from "@/components/SaveJobButton";
import { useAuth } from "@/_core/hooks/useAuth";
import { cn } from "@/lib/utils";

type SortOption = "date_desc" | "date_asc" | "budget_desc" | "budget_asc";
type LocationType = "remote" | "onsite" | "hybrid";

export default function Jobs() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("");
  const [location, setLocation] = useState("");
  const [locationType, setLocationType] = useState<LocationType | "">("");
  const [currency, setCurrency] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortOption>("date_desc");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [allJobs, setAllJobs] = useState<any[]>([]);
  const { t, language } = useLanguage();
  const { user } = useAuth();

  // Build query params
  const queryParams = useMemo(() => ({
    search: search || undefined,
    status: "open" as const,
    category: category || undefined,
    location: location || undefined,
    locationType: locationType || undefined,
    currency: currency || undefined,
    sortBy: sortBy,
    page,
    limit: 20,
  }), [search, category, location, locationType, currency, sortBy, page]);

  const { data: jobsData, isLoading, isFetching } = trpc.job.list.useQuery(queryParams);

  // Reset page and allJobs when filters change
  useEffect(() => {
    setPage(1);
    setAllJobs([]);
  }, [search, category, location, locationType, currency, sortBy]);

  // Accumulate jobs when data changes
  useEffect(() => {
    if (jobsData?.jobs) {
      if (page === 1) {
        setAllJobs(jobsData.jobs);
      } else {
        setAllJobs(prev => [...prev, ...jobsData.jobs]);
      }
    }
  }, [jobsData, page]);

  const hasMore = jobsData ? page < jobsData.totalPages : false;
  const totalJobs = jobsData?.total || 0;

  // Fetch selected job details
  const { data: selectedJobData, isLoading: selectedJobLoading } = trpc.job.get.useQuery(
    { id: selectedJobId! },
    { enabled: !!selectedJobId }
  );

  // Auto-select first job when jobs load
  useEffect(() => {
    if (allJobs && allJobs.length > 0 && !selectedJobId) {
      setSelectedJobId(allJobs[0].job.id);
    }
  }, [allJobs, selectedJobId]);

  // Reset selection when filters change and no matching job
  useEffect(() => {
    if (allJobs && selectedJobId) {
      const jobExists = allJobs.some((j: any) => j.job.id === selectedJobId);
      if (!jobExists && allJobs.length > 0) {
        setSelectedJobId(allJobs[0].job.id);
      } else if (!jobExists && allJobs.length === 0) {
        setSelectedJobId(null);
      }
    }
  }, [allJobs, selectedJobId]);

  const formatBudget = (min?: string | null, max?: string | null, type?: string | null, currency?: string | null) => {
    const currencySymbol = currency || "$";
    if (!min && !max) return t("jobs.budget");
    const suffix = type === "hourly" ? ` ${t("jobs.hourly")}` : "";
    if (min && max) return `${currencySymbol}${min} - ${currencySymbol}${max}${suffix}`;
    if (min) return `${currencySymbol}${min}+${suffix}`;
    if (max) return `${currencySymbol}${max}${suffix}`;
    return t("jobs.budget");
  };

  const clearFilters = () => {
    setCategory("");
    setLocation("");
    setLocationType("");
    setCurrency("");
    setSortBy("date_desc");
  };

  const hasActiveFilters = category || location || locationType || currency || sortBy !== "date_desc";

  const getSortLabel = (sort: SortOption) => {
    switch (sort) {
      case "date_desc": return language === "en" ? "Newest First" : language === "zh-TW" ? "最新優先" : "最新优先";
      case "date_asc": return language === "en" ? "Oldest First" : language === "zh-TW" ? "最舊優先" : "最旧优先";
      case "budget_desc": return language === "en" ? "Highest Budget" : language === "zh-TW" ? "預算最高" : "预算最高";
      case "budget_asc": return language === "en" ? "Lowest Budget" : language === "zh-TW" ? "預算最低" : "预算最低";
    }
  };

  const getLocationTypeLabel = (type: LocationType) => {
    switch (type) {
      case "remote": return t("jobs.remote");
      case "onsite": return t("jobs.onsite");
      case "hybrid": return t("jobs.hybrid");
    }
  };

  // Check if job deadline is within 7 days
  const getUrgencyStatus = (deadline: string | null | undefined) => {
    if (!deadline) return null;
    const deadlineDate = new Date(deadline);
    const now = new Date();
    const daysRemaining = Math.ceil((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysRemaining <= 0) return { type: "expired", days: 0 };
    if (daysRemaining <= 3) return { type: "urgent", days: daysRemaining };
    if (daysRemaining <= 7) return { type: "closing-soon", days: daysRemaining };
    return null;
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <div className="container py-6 flex-1 flex flex-col">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground mb-2">{language === "en" ? "Browse Jobs" : "瀏覽工作"}</h1>
          <p className="text-muted-foreground">{language === "en" ? "Find your next opportunity" : "尋找下一個機會"}</p>
        </div>

        {/* Search and Filters */}
        <div className="space-y-4 mb-6">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder={t("jobs.searchPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Filter Row */}
          <div className="flex flex-wrap gap-2 items-center">
            <Select value={category || "__all__"} onValueChange={(v) => setCategory(v === "__all__" ? "" : v)}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder={language === "en" ? "Category" : "類別"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">{language === "en" ? "All Categories" : "所有類別"}</SelectItem>
                {jobCategories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {getCategoryName(cat.id, language)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={language === "en" ? "Location" : "地點"}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="pl-10 w-[150px]"
              />
            </div>

            <Select value={locationType || "__all__"} onValueChange={(v) => setLocationType(v === "__all__" ? "" : v as LocationType)}>
              <SelectTrigger className="w-[130px]">
                <SelectValue placeholder={language === "en" ? "Work Type" : "工作類型"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">{language === "en" ? "All Types" : "所有類型"}</SelectItem>
                <SelectItem value="remote">{t("jobs.remote")}</SelectItem>
                <SelectItem value="onsite">{t("jobs.onsite")}</SelectItem>
                <SelectItem value="hybrid">{t("jobs.hybrid")}</SelectItem>
              </SelectContent>
            </Select>

            <Select value={currency || "__all__"} onValueChange={(v) => setCurrency(v === "__all__" ? "" : v)}>
              <SelectTrigger className="w-[100px]">
                <DollarSign className="w-4 h-4 mr-1" />
                <SelectValue placeholder={language === "en" ? "Currency" : "貨幣"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">{language === "en" ? "All" : "全部"}</SelectItem>
                <SelectItem value="HKD">HKD</SelectItem>
                <SelectItem value="USD">USD</SelectItem>
                <SelectItem value="CNY">CNY</SelectItem>
                <SelectItem value="EUR">EUR</SelectItem>
                <SelectItem value="GBP">GBP</SelectItem>
                <SelectItem value="JPY">JPY</SelectItem>
                <SelectItem value="SGD">SGD</SelectItem>
                <SelectItem value="TWD">TWD</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
              <SelectTrigger className="w-[140px]">
                <SlidersHorizontal className="w-4 h-4 mr-1" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date_desc">{getSortLabel("date_desc")}</SelectItem>
                <SelectItem value="date_asc">{getSortLabel("date_asc")}</SelectItem>
                <SelectItem value="budget_desc">{getSortLabel("budget_desc")}</SelectItem>
                <SelectItem value="budget_asc">{getSortLabel("budget_asc")}</SelectItem>
              </SelectContent>
            </Select>

            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1">
                <X className="w-4 h-4" />
                {language === "en" ? "Clear" : "清除"}
              </Button>
            )}
          </div>

          {/* Active Filters Display */}
          {hasActiveFilters && (
            <div className="flex flex-wrap gap-2">
              {category && (
                <Badge variant="secondary" className="gap-1">
                  {getCategoryName(category, language)}
                  <X className="w-3 h-3 cursor-pointer" onClick={() => setCategory("")} />
                </Badge>
              )}
              {location && (
                <Badge variant="secondary" className="gap-1">
                  <MapPin className="w-3 h-3" />
                  {location}
                  <X className="w-3 h-3 cursor-pointer" onClick={() => setLocation("")} />
                </Badge>
              )}
              {locationType && (
                <Badge variant="secondary" className="gap-1">
                  {getLocationTypeLabel(locationType)}
                  <X className="w-3 h-3 cursor-pointer" onClick={() => setLocationType("")} />
                </Badge>
              )}
              {currency && (
                <Badge variant="secondary" className="gap-1">
                  <DollarSign className="w-3 h-3" />
                  {currency}
                  <X className="w-3 h-3 cursor-pointer" onClick={() => setCurrency("")} />
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Split Panel Layout */}
        <div className="grid lg:grid-cols-5 gap-4 h-[calc(100vh-280px)]">
          {/* Left Panel - Job List */}
          <div className="lg:col-span-2 flex flex-col h-full overflow-hidden">
            <div className="flex items-center justify-between mb-3 flex-shrink-0">
              <p className="text-sm text-muted-foreground">
                {isLoading ? (
                  <Skeleton className="h-4 w-24" />
                ) : (
                  `${totalJobs} ${language === "en" ? "jobs found" : "個工作"}`
                )}
              </p>
            </div>
            
            <ScrollArea className="flex-1 pr-2 h-0">
              {isLoading && page === 1 ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Card key={i} className="border">
                      <CardContent className="p-4">
                        <Skeleton className="h-5 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-1/2 mb-2" />
                        <Skeleton className="h-4 w-full" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : allJobs && allJobs.length > 0 ? (
                <div className="space-y-2">
                  {allJobs.map((jobData) => {
                    const { job, client, skills } = jobData as any;
                    const urgency = getUrgencyStatus(job.deadline);
                    return (
                    <Card
                      key={job.id}
                      className={cn(
                        "border cursor-pointer transition-all hover:border-primary/50",
                        selectedJobId === job.id && "border-primary bg-primary/5 shadow-sm"
                      )}
                      onClick={() => setSelectedJobId(job.id)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            {/* Title and urgency badge row */}
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <h3 className={cn(
                                "font-semibold text-sm truncate",
                                selectedJobId === job.id && "text-primary"
                              )}>
                                {job.title}
                              </h3>
                              {/* Urgency Badge */}
                              {urgency && urgency.type === "urgent" && (
                                <Badge variant="destructive" className="text-[10px] px-1.5 py-0 gap-0.5 animate-pulse">
                                  <AlertTriangle className="w-3 h-3" />
                                  {urgency.days === 1 
                                    ? (language === "en" ? "1 day left" : "剩餘1天")
                                    : (language === "en" ? `${urgency.days} days left` : `剩餘${urgency.days}天`)}
                                </Badge>
                              )}
                              {urgency && urgency.type === "closing-soon" && (
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0 gap-0.5 border-orange-500 text-orange-600 bg-orange-50">
                                  <Timer className="w-3 h-3" />
                                  {language === "en" ? "Closing Soon" : "即將截止"}
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mb-1">
                              {getCategoryName(job.category, language)}
                            </p>
                            
                            {/* Prominent Budget Display */}
                            <div className="bg-primary/5 rounded-md px-2 py-1.5 mb-2">
                              <span className="flex items-center gap-1 font-semibold text-sm text-primary">
                                <DollarSign className="w-4 h-4" />
                                {formatBudget(job.budgetMin, job.budgetMax, job.budgetType, job.currency)}
                              </span>
                            </div>
                            
                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                              {job.location && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  <span className="truncate max-w-[100px]">{job.location}</span>
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                {job.locationType === "remote" ? t("jobs.remote") : 
                                 job.locationType === "onsite" ? t("jobs.onsite") : 
                                 job.locationType === "hybrid" ? t("jobs.hybrid") : t("jobs.remote")}
                              </Badge>
                              <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                                <Users className="w-3 h-3" />
                                {jobData.applicantCount || 0}
                              </span>
                              <span className="text-[10px] text-muted-foreground">
                                {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className={cn(
                            "w-4 h-4 text-muted-foreground flex-shrink-0 transition-colors",
                            selectedJobId === job.id && "text-primary"
                          )} />
                        </div>
                      </CardContent>
                    </Card>
                  );
                  })}
                  
                  {/* Load More Button */}
                  {hasMore && (
                    <div className="py-4 text-center">
                      <Button
                        variant="outline"
                        onClick={() => setPage(p => p + 1)}
                        disabled={isFetching}
                        className="w-full"
                      >
                        {isFetching ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            {language === "en" ? "Loading..." : "載入中..."}
                          </>
                        ) : (
                          <>
                            {language === "en" 
                              ? `Load More (${allJobs.length} of ${totalJobs})` 
                              : `載入更多 (${allJobs.length} / ${totalJobs})`}
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <Card className="border-dashed">
                  <CardContent className="py-12 text-center">
                    <Briefcase className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                    <h3 className="font-semibold mb-1">{t("jobs.noJobsFound")}</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      {hasActiveFilters
                        ? (language === "en" ? "Try adjusting your filters" : "嘗試調整篩選條件")
                        : t("jobs.tryAdjusting")}
                    </p>
                    {hasActiveFilters && (
                      <Button variant="outline" size="sm" onClick={clearFilters}>
                        {language === "en" ? "Clear Filters" : "清除篩選"}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )}
            </ScrollArea>
          </div>

          {/* Right Panel - Job Details */}
          <div className="lg:col-span-3 h-full overflow-hidden">
            <Card className="h-full flex flex-col">
              {selectedJobLoading ? (
                <CardContent className="p-6 flex-1">
                  <Skeleton className="h-8 w-3/4 mb-4" />
                  <Skeleton className="h-4 w-1/2 mb-6" />
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </CardContent>
              ) : selectedJobData ? (
                <>
                  <CardHeader className="pb-4 flex-shrink-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant={selectedJobData.job.locationType === "remote" ? "default" : "secondary"}>
                            {selectedJobData.job.locationType === "remote" ? t("jobs.remote") : 
                             selectedJobData.job.locationType === "onsite" ? t("jobs.onsite") : 
                             selectedJobData.job.locationType === "hybrid" ? t("jobs.hybrid") : t("jobs.remote")}
                          </Badge>
                          <Badge variant="outline" className="text-green-600 border-green-600">
                            {language === "en" ? "Open" : "開放"}
                          </Badge>
                        </div>
                        <CardTitle className="text-xl mb-2">{selectedJobData.job.title}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {getCategoryName(selectedJobData.job.category, language)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {user?.userType === "freelancer" && (
                          <SaveJobButton jobId={selectedJobData.job.id} />
                        )}
                        <Link href={`/jobs/${selectedJobData.job.id}`}>
                          <Button variant="outline" size="sm" className="gap-1">
                            <ExternalLink className="w-4 h-4" />
                            {language === "en" ? "Full Page" : "完整頁面"}
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardHeader>
                  <ScrollArea className="flex-1">
                    <CardContent className="pt-0">
                      {/* Client Info */}
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                        <User className="w-4 h-4" />
                        <span>{selectedJobData.client?.name || "Anonymous"}</span>
                        <span>•</span>
                        <Calendar className="w-4 h-4" />
                        <span>{formatDistanceToNow(new Date(selectedJobData.job.createdAt), { addSuffix: true })}</span>
                      </div>

                      {/* Budget and Type */}
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="p-3 bg-muted/50 rounded-lg">
                          <p className="text-xs text-muted-foreground mb-1">
                            <DollarSign className="w-3 h-3 inline mr-1" />
                            {t("jobs.budget")}
                          </p>
                          <p className="font-semibold">
                            {formatBudget(
                              selectedJobData.job.budgetMin,
                              selectedJobData.job.budgetMax,
                              selectedJobData.job.budgetType,
                              selectedJobData.job.currency
                            )}
                          </p>
                        </div>
                        <div className="p-3 bg-muted/50 rounded-lg">
                          <p className="text-xs text-muted-foreground mb-1">
                            <Briefcase className="w-3 h-3 inline mr-1" />
                            {language === "en" ? "Work Type" : "工作類型"}
                          </p>
                          <p className="font-semibold capitalize">
                            {selectedJobData.job.locationType === "remote" ? t("jobs.remote") : 
                             selectedJobData.job.locationType === "onsite" ? t("jobs.onsite") : 
                             selectedJobData.job.locationType === "hybrid" ? t("jobs.hybrid") : t("jobs.remote")}
                          </p>
                        </div>
                      </div>

                      {/* Description */}
                      <div className="mb-6">
                        <h4 className="font-semibold mb-2">{language === "en" ? "Description" : "描述"}</h4>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {selectedJobData.job.description}
                        </p>
                      </div>

                      {/* Requirements */}
                      {selectedJobData.job.requirements && (
                        <div className="mb-6">
                          <h4 className="font-semibold mb-2">{language === "en" ? "Requirements" : "要求"}</h4>
                          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                            {selectedJobData.job.requirements}
                          </p>
                        </div>
                      )}

                      {/* Skills */}
                      {selectedJobData.skills && selectedJobData.skills.length > 0 && (
                        <div className="mb-6">
                          <h4 className="font-semibold mb-2">{language === "en" ? "Required Skills" : "所需技能"}</h4>
                          <div className="flex flex-wrap gap-2">
                            {selectedJobData.skills.map((skill: any) => (
                              <Badge key={skill.id} variant="secondary">
                                {skill.name}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Apply Button */}
                      {user?.userType === "freelancer" && (
                        <Link href={`/jobs/${selectedJobData.job.id}/apply`}>
                          <Button className="w-full gap-2">
                            {language === "en" ? "Apply Now" : "立即申請"}
                            <ArrowRight className="w-4 h-4" />
                          </Button>
                        </Link>
                      )}
                    </CardContent>
                  </ScrollArea>
                </>
              ) : (
                <CardContent className="flex-1 flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>{language === "en" ? "Select a job to view details" : "選擇一個工作查看詳情"}</p>
                  </div>
                </CardContent>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
