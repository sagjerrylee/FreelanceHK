import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import { Link, useLocation } from "wouter";
import {
  Plus,
  Briefcase,
  Users,
  Clock,
  DollarSign,
  ArrowRight,
  FileText,
  Eye,
  MoreVertical,
  CheckCircle,
  XCircle,
  Circle,
  Pencil,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useLanguage } from "@/contexts/LanguageContext";

export default function ClientDashboard() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();

  const { language } = useLanguage();
  const utils = trpc.useUtils();

  const { data: jobs, isLoading: jobsLoading } = trpc.job.myJobs.useQuery(undefined, {
    enabled: isAuthenticated && user?.userType === "client",
  });

  const updateStatusMutation = trpc.job.updateStatus.useMutation({
    onSuccess: (data) => {
      utils.job.myJobs.invalidate();
      toast.success(
        language === "zh-TW" ? "狀態已更新" : language === "zh-CN" ? "状态已更新" : "Status Updated",
        {
          description: language === "zh-TW" 
            ? `工作狀態已更新為 ${getStatusLabel(data.status)}`
            : language === "zh-CN"
            ? `工作状态已更新为 ${getStatusLabel(data.status)}`
            : `Job status updated to ${getStatusLabel(data.status)}`,
        }
      );
    },
    onError: (error) => {
      toast.error(
        language === "zh-TW" ? "更新失敗" : language === "zh-CN" ? "更新失败" : "Update Failed",
        { description: error.message }
      );
    },
  });

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "open":
        return language === "zh-TW" ? "開放中" : language === "zh-CN" ? "开放中" : "Open";
      case "closed":
        return language === "zh-TW" ? "已關閉" : language === "zh-CN" ? "已关闭" : "Closed";
      case "cancelled":
        return language === "zh-TW" ? "已取消" : language === "zh-CN" ? "已取消" : "Cancelled";
      case "in_progress":
        return language === "zh-TW" ? "進行中" : language === "zh-CN" ? "进行中" : "In Progress";
      case "completed":
        return language === "zh-TW" ? "已完成" : language === "zh-CN" ? "已完成" : "Completed";
      case "draft":
        return language === "zh-TW" ? "草稿" : language === "zh-CN" ? "草稿" : "Draft";
      default:
        return status;
    }
  };

  const handleStatusChange = (jobId: number, newStatus: "open" | "closed" | "cancelled") => {
    updateStatusMutation.mutate({ id: jobId, status: newStatus });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-8">
          <Skeleton className="h-10 w-64 mb-8" />
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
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
          <Briefcase className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">
            {language === "zh-TW" ? "需要登入" : language === "zh-CN" ? "需要登录" : "Sign In Required"}
          </h1>
          <p className="text-muted-foreground mb-6">
            {language === "zh-TW" ? "請登入以訪問您的客戶儀表板。" : language === "zh-CN" ? "请登录以访问您的客户仪表板。" : "Please sign in to access your client dashboard."}
          </p>
          <a href={getLoginUrl()}>
            <Button>{language === "zh-TW" ? "登入" : language === "zh-CN" ? "登录" : "Sign In"}</Button>
          </a>
        </div>
      </div>
    );
  }

  if (user?.userType !== "client") {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-16 text-center">
          <Briefcase className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">
            {language === "zh-TW" ? "需要客戶權限" : language === "zh-CN" ? "需要客户权限" : "Client Access Required"}
          </h1>
          <p className="text-muted-foreground mb-6">
            {language === "zh-TW" ? "此儀表板僅供客戶使用。您想發布工作嗎？" : language === "zh-CN" ? "此仪表板仅供客户使用。您想发布工作吗？" : "This dashboard is for clients. Would you like to post a job?"}
          </p>
          <Link href="/client/post-job">
            <Button>{language === "zh-TW" ? "發布您的第一份工作" : language === "zh-CN" ? "发布您的第一份工作" : "Post Your First Job"}</Button>
          </Link>
        </div>
      </div>
    );
  }

  const totalJobs = jobs?.length || 0;
  const openJobs = jobs?.filter((j) => j.status === "open").length || 0;
  const closedJobs = jobs?.filter((j) => j.status === "closed").length || 0;
  const totalApplications = jobs?.reduce((acc, j) => acc + j.applicationCount, 0) || 0;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "bg-green-100 text-green-800";
      case "closed":
        return "bg-yellow-100 text-yellow-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-gray-100 text-gray-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "open":
        return <Circle className="w-4 h-4 text-green-600" />;
      case "closed":
        return <CheckCircle className="w-4 h-4 text-yellow-600" />;
      case "cancelled":
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Circle className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {language === "zh-TW" ? "客戶儀表板" : language === "zh-CN" ? "客户仪表板" : "Client Dashboard"}
            </h1>
            <p className="text-muted-foreground">
              {language === "zh-TW" ? "管理您的工作和申請" : language === "zh-CN" ? "管理您的工作和申请" : "Manage your jobs and applications"}
            </p>
          </div>
          <Link href="/client/post-job">
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              {language === "zh-TW" ? "發布新工作" : language === "zh-CN" ? "发布新工作" : "Post New Job"}
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Briefcase className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {language === "zh-TW" ? "總工作數" : language === "zh-CN" ? "总工作数" : "Total Jobs"}
                  </p>
                  <p className="text-2xl font-bold">{totalJobs}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                  <Circle className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {language === "zh-TW" ? "開放中" : language === "zh-CN" ? "开放中" : "Open Jobs"}
                  </p>
                  <p className="text-2xl font-bold">{openJobs}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {language === "zh-TW" ? "已關閉" : language === "zh-CN" ? "已关闭" : "Closed Jobs"}
                  </p>
                  <p className="text-2xl font-bold">{closedJobs}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {language === "zh-TW" ? "總申請數" : language === "zh-CN" ? "总申请数" : "Total Applications"}
                  </p>
                  <p className="text-2xl font-bold">{totalApplications}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Jobs List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              {language === "zh-TW" ? "您的工作" : language === "zh-CN" ? "您的工作" : "Your Jobs"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {jobsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24" />
                ))}
              </div>
            ) : jobs && jobs.length > 0 ? (
              <div className="space-y-4">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors gap-4"
                  >
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-semibold">{job.title}</h3>
                        <Badge className={getStatusColor(job.status || "open")}>
                          {getStatusLabel(job.status || "open")}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {job.applicationCount} {language === "zh-TW" ? "份申請" : language === "zh-CN" ? "份申请" : `application${job.applicationCount !== 1 ? "s" : ""}`}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {/* Status Dropdown */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm" className="gap-1">
                            {getStatusIcon(job.status || "open")}
                            {language === "zh-TW" ? "狀態" : language === "zh-CN" ? "状态" : "Status"}
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => handleStatusChange(job.id, "open")}
                            disabled={job.status === "open" || updateStatusMutation.isPending}
                            className="gap-2"
                          >
                            <Circle className="w-4 h-4 text-green-600" />
                            {language === "zh-TW" ? "開放中" : language === "zh-CN" ? "开放中" : "Open"}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleStatusChange(job.id, "closed")}
                            disabled={job.status === "closed" || updateStatusMutation.isPending}
                            className="gap-2"
                          >
                            <CheckCircle className="w-4 h-4 text-yellow-600" />
                            {language === "zh-TW" ? "已關閉" : language === "zh-CN" ? "已关闭" : "Closed"}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleStatusChange(job.id, "cancelled")}
                            disabled={job.status === "cancelled" || updateStatusMutation.isPending}
                            className="gap-2 text-red-600"
                          >
                            <XCircle className="w-4 h-4" />
                            {language === "zh-TW" ? "已取消" : language === "zh-CN" ? "已取消" : "Cancelled"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>

                      <Link href={`/client/jobs/${job.id}/edit`}>
                        <Button variant="outline" size="sm" className="gap-1">
                          <Pencil className="w-4 h-4" />
                          {language === "zh-TW" ? "編輯" : language === "zh-CN" ? "编辑" : "Edit"}
                        </Button>
                      </Link>
                      <Link href={`/jobs/${job.id}`}>
                        <Button variant="outline" size="sm" className="gap-1">
                          <Eye className="w-4 h-4" />
                          {language === "zh-TW" ? "查看" : language === "zh-CN" ? "查看" : "View"}
                        </Button>
                      </Link>
                      <Link href={`/client/jobs/${job.id}/applications`}>
                        <Button size="sm" className="gap-1">
                          {language === "zh-TW" ? "申請" : language === "zh-CN" ? "申请" : "Applications"}
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  {language === "zh-TW" ? "還沒有工作" : language === "zh-CN" ? "还没有工作" : "No jobs yet"}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {language === "zh-TW" ? "發布您的第一份工作，開始接收來自優秀自由工作者的申請。" : language === "zh-CN" ? "发布您的第一份工作，开始接收来自优秀自由工作者的申请。" : "Post your first job to start receiving applications from talented freelancers."}
                </p>
                <Link href="/client/post-job">
                  <Button className="gap-2">
                    <Plus className="w-4 h-4" />
                    {language === "zh-TW" ? "發布您的第一份工作" : language === "zh-CN" ? "发布您的第一份工作" : "Post Your First Job"}
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
