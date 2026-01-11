import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import {
  Sparkles,
  MapPin,
  DollarSign,
  ArrowRight,
  Clock,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useLanguage } from "@/contexts/LanguageContext";

const translations = {
  en: {
    title: "Recommended Jobs",
    subtitle: "Jobs matching your skills and preferences",
    matchScore: "Match",
    viewJob: "View Job",
    viewAll: "View All Recommendations",
    noRecommendations: "No job recommendations yet",
    noRecommendationsDesc: "We'll notify you when jobs matching your skills are posted.",
    whyMatch: "Why this matches you",
    applied: "Applied",
    new: "New",
    postedAgo: "Posted",
  },
  "zh-TW": {
    title: "推薦工作",
    subtitle: "符合您技能和偏好的工作",
    matchScore: "匹配度",
    viewJob: "查看工作",
    viewAll: "查看所有推薦",
    noRecommendations: "暫無工作推薦",
    noRecommendationsDesc: "當有符合您技能的工作發佈時，我們會通知您。",
    whyMatch: "為什麼適合您",
    applied: "已申請",
    new: "新",
    postedAgo: "發佈於",
  },
  "zh-CN": {
    title: "推荐工作",
    subtitle: "符合您技能和偏好的工作",
    matchScore: "匹配度",
    viewJob: "查看工作",
    viewAll: "查看所有推荐",
    noRecommendations: "暂无工作推荐",
    noRecommendationsDesc: "当有符合您技能的工作发布时，我们会通知您。",
    whyMatch: "为什么适合您",
    applied: "已申请",
    new: "新",
    postedAgo: "发布于",
  },
};

interface JobRecommendationsProps {
  limit?: number;
  showViewAll?: boolean;
}

export default function JobRecommendations({ limit = 5, showViewAll = true }: JobRecommendationsProps) {
  const { language } = useLanguage();
  const t = translations[language];
  
  const { data: recommendations, isLoading } = trpc.recommendations.list.useQuery();
  const markClickedMutation = trpc.recommendations.markClicked.useMutation();

  const handleJobClick = (recommendationId: number) => {
    markClickedMutation.mutate({ recommendationId });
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

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            {t.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-4 border rounded-lg">
                <Skeleton className="h-5 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2 mb-2" />
                <Skeleton className="h-4 w-1/4" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const displayedRecommendations = recommendations?.slice(0, limit) || [];

  if (displayedRecommendations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            {t.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="font-medium text-muted-foreground">{t.noRecommendations}</p>
            <p className="text-sm text-muted-foreground mt-1">{t.noRecommendationsDesc}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              {t.title}
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">{t.subtitle}</p>
          </div>
          {showViewAll && (
            <Link href="/freelancer/recommendations">
              <Button variant="ghost" size="sm" className="gap-1">
                {t.viewAll}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {displayedRecommendations.map(({ recommendation, job, client }) => {
            const isNew = new Date(recommendation.createdAt).getTime() > Date.now() - 24 * 60 * 60 * 1000;
            
            return (
              <Link
                key={recommendation.id}
                href={`/jobs/${job.id}`}
                onClick={() => handleJobClick(recommendation.id)}
              >
                <div className="p-4 border rounded-lg hover:border-primary/50 hover:bg-accent/50 transition-all cursor-pointer group">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                          {job.title}
                        </h4>
                        {isNew && (
                          <Badge variant="secondary" className="bg-primary/10 text-primary text-xs">
                            {t.new}
                          </Badge>
                        )}
                        {recommendation.isApplied === 1 && (
                          <Badge variant="outline" className="text-green-600 border-green-200 text-xs gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            {t.applied}
                          </Badge>
                        )}
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-2">
                        {client.name} • {job.category}
                      </p>
                      
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        {job.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {job.location}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <DollarSign className="w-3 h-3" />
                          {formatBudget(job.budgetMin, job.budgetMax, job.currency)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {t.postedAgo} {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
                        </span>
                      </div>

                      {/* Match reasons */}
                      {recommendation.matchReasons && recommendation.matchReasons.length > 0 && (
                        <div className="mt-3 pt-3 border-t">
                          <p className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            {t.whyMatch}:
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {recommendation.matchReasons.slice(0, 3).map((reason, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs font-normal">
                                {reason}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex flex-col items-end gap-2">
                      <Badge className={`${getMatchScoreColor(recommendation.matchScore)} border`}>
                        {t.matchScore}: {recommendation.matchScore}%
                      </Badge>
                      <Button variant="ghost" size="sm" className="gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {t.viewJob}
                        <ArrowRight className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
