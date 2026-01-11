import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import { TrendingUp, Users, Briefcase, FileText } from "lucide-react";
import { trpc } from "@/lib/trpc";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

type TimeRange = "daily" | "weekly" | "monthly" | "yearly";

const timeRangeLabels: Record<TimeRange, string> = {
  daily: "Last 30 Days",
  weekly: "Last 12 Weeks",
  monthly: "Last 12 Months",
  yearly: "Last 5 Years",
};

const statusColors: Record<string, string> = {
  open: "rgba(34, 197, 94, 0.8)",
  closed: "rgba(239, 68, 68, 0.8)",
  in_progress: "rgba(59, 130, 246, 0.8)",
  completed: "rgba(168, 85, 247, 0.8)",
  cancelled: "rgba(107, 114, 128, 0.8)",
  pending: "rgba(251, 191, 36, 0.8)",
  accepted: "rgba(34, 197, 94, 0.8)",
  rejected: "rgba(239, 68, 68, 0.8)",
  withdrawn: "rgba(107, 114, 128, 0.8)",
};

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "top" as const,
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        stepSize: 1,
      },
    },
  },
};

const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "right" as const,
    },
  },
};

export default function AdminAnalytics() {
  const [timeRange, setTimeRange] = useState<TimeRange>("monthly");

  // Use tRPC hooks for data fetching
  const { data: jobsAnalytics, isLoading: jobsLoading } = (trpc as any).admin.getJobsAnalytics.useQuery(
    { range: timeRange },
    { staleTime: 60000 }
  );

  const { data: usersAnalytics, isLoading: usersLoading } = (trpc as any).admin.getUsersAnalytics.useQuery(
    { range: timeRange },
    { staleTime: 60000 }
  );

  const { data: clientsAnalytics, isLoading: clientsLoading } = (trpc as any).admin.getClientsAnalytics.useQuery(
    { range: timeRange },
    { staleTime: 60000 }
  );

  const { data: freelancersAnalytics, isLoading: freelancersLoading } = (trpc as any).admin.getFreelancersAnalytics.useQuery(
    { range: timeRange },
    { staleTime: 60000 }
  );

  const { data: applicationsAnalytics, isLoading: applicationsLoading } = (trpc as any).admin.getApplicationsAnalytics.useQuery(
    { range: timeRange },
    { staleTime: 60000 }
  );

  // Prepare chart data
  const jobsChartData = useMemo(() => {
    if (!jobsAnalytics?.data) return null;
    return {
      labels: jobsAnalytics.data.map((d: { period: string }) => formatPeriodLabel(d.period, timeRange)),
      datasets: [
        {
          label: "Jobs Created",
          data: jobsAnalytics.data.map((d: { count: number }) => d.count),
          borderColor: "rgba(59, 130, 246, 1)",
          backgroundColor: "rgba(59, 130, 246, 0.1)",
          fill: true,
          tension: 0.4,
        },
      ],
    };
  }, [jobsAnalytics, timeRange]);

  const jobStatusChartData = useMemo(() => {
    if (!jobsAnalytics?.statusBreakdown) return null;
    return {
      labels: jobsAnalytics.statusBreakdown.map((d: { status: string | null }) => formatStatus(d.status || "unknown")),
      datasets: [
        {
          data: jobsAnalytics.statusBreakdown.map((d: { count: number }) => d.count),
          backgroundColor: jobsAnalytics.statusBreakdown.map(
            (d: { status: string | null }) => statusColors[d.status || "unknown"] || "rgba(107, 114, 128, 0.8)"
          ),
          borderWidth: 0,
        },
      ],
    };
  }, [jobsAnalytics]);

  const usersChartData = useMemo(() => {
    if (!usersAnalytics?.data || !clientsAnalytics?.data || !freelancersAnalytics?.data) return null;
    
    // Get all unique periods
    const allPeriods = new Set([
      ...usersAnalytics.data.map((d: { period: string }) => d.period),
      ...clientsAnalytics.data.map((d: { period: string }) => d.period),
      ...freelancersAnalytics.data.map((d: { period: string }) => d.period),
    ]);
    const sortedPeriods = Array.from(allPeriods).sort();

    // Create lookup maps
    const usersMap = new Map(usersAnalytics.data.map((d: { period: string; count: number }) => [d.period, d.count]));
    const clientsMap = new Map(clientsAnalytics.data.map((d: { period: string; count: number }) => [d.period, d.count]));
    const freelancersMap = new Map(freelancersAnalytics.data.map((d: { period: string; count: number }) => [d.period, d.count]));

    return {
      labels: sortedPeriods.map((p) => formatPeriodLabel(p, timeRange)),
      datasets: [
        {
          label: "Total Users",
          data: sortedPeriods.map((p) => usersMap.get(p) || 0),
          borderColor: "rgba(59, 130, 246, 1)",
          backgroundColor: "rgba(59, 130, 246, 0.8)",
        },
        {
          label: "Clients",
          data: sortedPeriods.map((p) => clientsMap.get(p) || 0),
          borderColor: "rgba(34, 197, 94, 1)",
          backgroundColor: "rgba(34, 197, 94, 0.8)",
        },
        {
          label: "Freelancers",
          data: sortedPeriods.map((p) => freelancersMap.get(p) || 0),
          borderColor: "rgba(168, 85, 247, 1)",
          backgroundColor: "rgba(168, 85, 247, 0.8)",
        },
      ],
    };
  }, [usersAnalytics, clientsAnalytics, freelancersAnalytics, timeRange]);

  const userTypeChartData = useMemo(() => {
    if (!usersAnalytics?.typeBreakdown) return null;
    return {
      labels: usersAnalytics.typeBreakdown.map((d: { userType: string | null }) => formatUserType(d.userType)),
      datasets: [
        {
          data: usersAnalytics.typeBreakdown.map((d: { count: number }) => d.count),
          backgroundColor: [
            "rgba(34, 197, 94, 0.8)",
            "rgba(168, 85, 247, 0.8)",
            "rgba(107, 114, 128, 0.8)",
          ],
          borderWidth: 0,
        },
      ],
    };
  }, [usersAnalytics]);

  const applicationsChartData = useMemo(() => {
    if (!applicationsAnalytics?.data) return null;
    return {
      labels: applicationsAnalytics.data.map((d: { period: string }) => formatPeriodLabel(d.period, timeRange)),
      datasets: [
        {
          label: "Applications",
          data: applicationsAnalytics.data.map((d: { count: number }) => d.count),
          borderColor: "rgba(251, 191, 36, 1)",
          backgroundColor: "rgba(251, 191, 36, 0.1)",
          fill: true,
          tension: 0.4,
        },
      ],
    };
  }, [applicationsAnalytics, timeRange]);

  const applicationStatusChartData = useMemo(() => {
    if (!applicationsAnalytics?.statusBreakdown) return null;
    return {
      labels: applicationsAnalytics.statusBreakdown.map((d: { status: string | null }) => formatStatus(d.status || "unknown")),
      datasets: [
        {
          data: applicationsAnalytics.statusBreakdown.map((d: { count: number }) => d.count),
          backgroundColor: applicationsAnalytics.statusBreakdown.map(
            (d: { status: string | null }) => statusColors[d.status || "unknown"] || "rgba(107, 114, 128, 0.8)"
          ),
          borderWidth: 0,
        },
      ],
    };
  }, [applicationsAnalytics]);

  const isLoading = jobsLoading || usersLoading || clientsLoading || freelancersLoading || applicationsLoading;

  return (
    <div className="space-y-6">
      {/* Time Range Selector */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Analytics Overview</h2>
        </div>
        <Select value={timeRange} onValueChange={(v) => setTimeRange(v as TimeRange)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select time range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="daily">Daily (30 days)</SelectItem>
            <SelectItem value="weekly">Weekly (12 weeks)</SelectItem>
            <SelectItem value="monthly">Monthly (12 months)</SelectItem>
            <SelectItem value="yearly">Yearly (5 years)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="jobs" className="space-y-4">
        <TabsList>
          <TabsTrigger value="jobs" className="flex items-center gap-2">
            <Briefcase className="h-4 w-4" />
            Jobs
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Users
          </TabsTrigger>
          <TabsTrigger value="applications" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Applications
          </TabsTrigger>
        </TabsList>

        {/* Jobs Tab */}
        <TabsContent value="jobs" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Jobs Over Time</CardTitle>
                <CardDescription>{timeRangeLabels[timeRange]}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {isLoading ? (
                    <div className="h-full flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : jobsChartData ? (
                    <Line data={jobsChartData} options={chartOptions} />
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      No data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Job Status Distribution</CardTitle>
                <CardDescription>Current breakdown by status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {isLoading ? (
                    <div className="h-full flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : jobStatusChartData ? (
                    <Doughnut data={jobStatusChartData} options={doughnutOptions} />
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      No data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">User Registrations Over Time</CardTitle>
                <CardDescription>{timeRangeLabels[timeRange]}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {isLoading ? (
                    <div className="h-full flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : usersChartData ? (
                    <Bar data={usersChartData} options={chartOptions} />
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      No data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">User Type Distribution</CardTitle>
                <CardDescription>Current breakdown by type</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {isLoading ? (
                    <div className="h-full flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : userTypeChartData ? (
                    <Doughnut data={userTypeChartData} options={doughnutOptions} />
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      No data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Applications Tab */}
        <TabsContent value="applications" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Applications Over Time</CardTitle>
                <CardDescription>{timeRangeLabels[timeRange]}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {isLoading ? (
                    <div className="h-full flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : applicationsChartData ? (
                    <Line data={applicationsChartData} options={chartOptions} />
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      No data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Application Status Distribution</CardTitle>
                <CardDescription>Current breakdown by status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {isLoading ? (
                    <div className="h-full flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : applicationStatusChartData ? (
                    <Doughnut data={applicationStatusChartData} options={doughnutOptions} />
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      No data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Helper functions
function formatPeriodLabel(period: string, range: TimeRange): string {
  if (range === "daily") {
    // Format: YYYY-MM-DD -> Jan 1
    const date = new Date(period);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }
  if (range === "weekly") {
    // Format: YYYY-WW -> Week WW
    const [, week] = period.split("-");
    return `W${week}`;
  }
  if (range === "monthly") {
    // Format: YYYY-MM -> Jan 2024
    const [year, month] = period.split("-");
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
  }
  // yearly: YYYY -> 2024
  return period;
}

function formatStatus(status: string): string {
  return status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatUserType(userType: string | null): string {
  if (!userType) return "Not Set";
  return userType.charAt(0).toUpperCase() + userType.slice(1);
}
