import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchableSelect, type SearchableSelectOption } from "@/components/ui/searchable-select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import Navbar from "@/components/Navbar";
import { Link, useLocation, useParams } from "wouter";
import { ArrowLeft, Briefcase, Loader2, Save, Cloud, CloudOff } from "lucide-react";
import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { jobCategories, getSubCategories } from "@shared/jobCategories";
import { currencies, DEFAULT_CURRENCY } from "@shared/currencies";

// Draft storage key prefix
const DRAFT_KEY_PREFIX = "job_edit_draft_";

interface JobDraft {
  title: string;
  description: string;
  category: string;
  subCategory: string;
  requirements: string;
  budgetMin: string;
  budgetMax: string;
  budgetType: "hourly" | "fixed";
  currency: string;
  location: string;
  locationType: "remote" | "onsite" | "hybrid";
  duration: string;
  savedAt: number;
}

export default function EditJob() {
  const { id } = useParams<{ id: string }>();
  const jobId = parseInt(id || "0");
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();
  const { language } = useLanguage();

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [requirements, setRequirements] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [budgetType, setBudgetType] = useState<"hourly" | "fixed">("fixed");
  const [currency, setCurrency] = useState(DEFAULT_CURRENCY);
  const [location, setJobLocation] = useState("");
  const [locationType, setLocationType] = useState<"remote" | "onsite" | "hybrid">("remote");
  const [duration, setDuration] = useState("");
  const [isInitialized, setIsInitialized] = useState(false);

  // Auto-save state
  const [autoSaveStatus, setAutoSaveStatus] = useState<"saved" | "saving" | "unsaved">("saved");
  const [showDraftRecoveryDialog, setShowDraftRecoveryDialog] = useState(false);
  const [pendingDraft, setPendingDraft] = useState<JobDraft | null>(null);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedDraftRef = useRef<string>("");

  // Get draft storage key for this job
  const getDraftKey = useCallback(() => `${DRAFT_KEY_PREFIX}${jobId}`, [jobId]);

  // Get current form data as draft
  const getCurrentDraft = useCallback((): JobDraft => ({
    title,
    description,
    category,
    subCategory,
    requirements,
    budgetMin,
    budgetMax,
    budgetType,
    currency,
    location,
    locationType,
    duration,
    savedAt: Date.now(),
  }), [title, description, category, subCategory, requirements, budgetMin, budgetMax, budgetType, currency, location, locationType, duration]);

  // Save draft to local storage
  const saveDraft = useCallback(() => {
    const draft = getCurrentDraft();
    const draftString = JSON.stringify(draft);
    
    // Only save if there are actual changes
    if (draftString !== lastSavedDraftRef.current) {
      localStorage.setItem(getDraftKey(), draftString);
      lastSavedDraftRef.current = draftString;
      setAutoSaveStatus("saved");
    }
  }, [getCurrentDraft, getDraftKey]);

  // Load draft from local storage
  const loadDraft = useCallback((): JobDraft | null => {
    try {
      const draftString = localStorage.getItem(getDraftKey());
      if (draftString) {
        return JSON.parse(draftString) as JobDraft;
      }
    } catch (e) {
      console.error("Failed to load draft:", e);
    }
    return null;
  }, [getDraftKey]);

  // Clear draft from local storage
  const clearDraft = useCallback(() => {
    localStorage.removeItem(getDraftKey());
    lastSavedDraftRef.current = "";
  }, [getDraftKey]);

  // Apply draft to form
  const applyDraft = useCallback((draft: JobDraft) => {
    setTitle(draft.title);
    setDescription(draft.description);
    setCategory(draft.category);
    setSubCategory(draft.subCategory);
    setRequirements(draft.requirements);
    setBudgetMin(draft.budgetMin);
    setBudgetMax(draft.budgetMax);
    setBudgetType(draft.budgetType);
    setCurrency(draft.currency);
    setJobLocation(draft.location);
    setLocationType(draft.locationType);
    setDuration(draft.duration);
    lastSavedDraftRef.current = JSON.stringify(draft);
  }, []);

  // Debounced auto-save effect
  useEffect(() => {
    if (!isInitialized) return;

    setAutoSaveStatus("unsaved");

    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    autoSaveTimeoutRef.current = setTimeout(() => {
      setAutoSaveStatus("saving");
      saveDraft();
    }, 1500); // Auto-save after 1.5 seconds of inactivity

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [title, description, category, subCategory, requirements, budgetMin, budgetMax, budgetType, currency, location, locationType, duration, isInitialized, saveDraft]);

  // Fetch job data
  const { data: job, isLoading: jobLoading, error: jobError } = trpc.job.get.useQuery(
    { id: jobId },
    { enabled: jobId > 0 }
  );

  // Initialize form with job data and check for drafts
  useEffect(() => {
    if (job?.job && !isInitialized) {
      const jobData = job.job;
      const existingDraft = loadDraft();

      // Check if there's a draft that's newer than the job's last update
      if (existingDraft && existingDraft.savedAt > new Date(jobData.updatedAt || jobData.createdAt).getTime()) {
        // Show recovery dialog
        setPendingDraft(existingDraft);
        setShowDraftRecoveryDialog(true);
        
        // Initialize with original job data first
        setTitle(jobData.title || "");
        setDescription(jobData.description || "");
        setCategory(jobData.category || "");
        setSubCategory(jobData.subCategory || "");
        setRequirements(jobData.requirements || "");
        setBudgetMin(jobData.budgetMin || "");
        setBudgetMax(jobData.budgetMax || "");
        setBudgetType((jobData.budgetType as "hourly" | "fixed") || "fixed");
        setCurrency(jobData.currency || DEFAULT_CURRENCY);
        setJobLocation(jobData.location || "");
        setLocationType((jobData.locationType as "remote" | "onsite" | "hybrid") || "remote");
        setDuration(jobData.duration || "");
      } else {
        // No draft or draft is older, use job data
        setTitle(jobData.title || "");
        setDescription(jobData.description || "");
        setCategory(jobData.category || "");
        setSubCategory(jobData.subCategory || "");
        setRequirements(jobData.requirements || "");
        setBudgetMin(jobData.budgetMin || "");
        setBudgetMax(jobData.budgetMax || "");
        setBudgetType((jobData.budgetType as "hourly" | "fixed") || "fixed");
        setCurrency(jobData.currency || DEFAULT_CURRENCY);
        setJobLocation(jobData.location || "");
        setLocationType((jobData.locationType as "remote" | "onsite" | "hybrid") || "remote");
        setDuration(jobData.duration || "");
        
        // Clear any old draft
        clearDraft();
      }
      
      setIsInitialized(true);
    }
  }, [job, isInitialized, loadDraft, clearDraft]);

  // Handle draft recovery dialog actions
  const handleRecoverDraft = () => {
    if (pendingDraft) {
      applyDraft(pendingDraft);
      toast.success(
        language === "zh-TW" ? "已恢復草稿" : 
        language === "zh-CN" ? "已恢复草稿" : 
        "Draft recovered"
      );
    }
    setShowDraftRecoveryDialog(false);
    setPendingDraft(null);
  };

  const handleDiscardDraft = () => {
    clearDraft();
    setShowDraftRecoveryDialog(false);
    setPendingDraft(null);
    toast.info(
      language === "zh-TW" ? "已捨棄草稿" : 
      language === "zh-CN" ? "已舍弃草稿" : 
      "Draft discarded"
    );
  };

  // Get sub-categories based on selected main category
  const availableSubCategories = useMemo(() => {
    if (!category) return [];
    return getSubCategories(category);
  }, [category]);

  // Get localized category name
  const getCategoryDisplayName = (cat: typeof jobCategories[0]) => {
    switch (language) {
      case "zh-TW":
        return cat.nameZhTW;
      case "zh-CN":
        return cat.nameZhCN;
      default:
        return cat.name;
    }
  };

  // Get localized sub-category name
  const getSubCategoryDisplayName = (subCat: { name: string; nameZhTW: string; nameZhCN: string }) => {
    switch (language) {
      case "zh-TW":
        return subCat.nameZhTW;
      case "zh-CN":
        return subCat.nameZhCN;
      default:
        return subCat.name;
    }
  };

  // Convert job categories to searchable options
  const jobCategoryOptions: SearchableSelectOption[] = useMemo(() => {
    return jobCategories.map((cat) => ({
      value: cat.id,
      label: getCategoryDisplayName(cat),
      searchTerms: [cat.name, cat.nameZhTW, cat.nameZhCN],
    }));
  }, [language]);

  // Convert sub-categories to searchable options
  const subCategoryOptions: SearchableSelectOption[] = useMemo(() => {
    return availableSubCategories.map((subCat) => ({
      value: subCat.id,
      label: getSubCategoryDisplayName(subCat),
      searchTerms: [subCat.name, subCat.nameZhTW, subCat.nameZhCN],
    }));
  }, [availableSubCategories, language]);

  const updateJobMutation = trpc.job.update.useMutation({
    onSuccess: () => {
      // Clear draft on successful save
      clearDraft();
      toast.success(
        language === "zh-TW" ? "職位更新成功！" : 
        language === "zh-CN" ? "职位更新成功！" : 
        "Job updated successfully!"
      );
      utils.job.get.invalidate({ id: jobId });
      utils.job.list.invalidate();
      setLocation(`/jobs/${jobId}`);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleCategoryChange = (value: string) => {
    setCategory(value);
    setSubCategory("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      toast.error(
        language === "zh-TW" ? "請填寫必填欄位" : 
        language === "zh-CN" ? "请填写必填字段" : 
        "Please fill in the required fields"
      );
      return;
    }

    if (!category) {
      toast.error(
        language === "zh-TW" ? "請選擇職位類別" : 
        language === "zh-CN" ? "请选择职位类别" : 
        "Please select a job category"
      );
      return;
    }

    updateJobMutation.mutate({
      id: jobId,
      title,
      description,
      requirements: requirements || undefined,
      budgetMin: budgetMin || undefined,
      budgetMax: budgetMax || undefined,
      budgetType,
      location: location || undefined,
      locationType,
      duration: duration || undefined,
    });
  };

  // Localized placeholders
  const getSearchPlaceholder = () => {
    return language === "zh-TW" ? "搜尋..." : language === "zh-CN" ? "搜索..." : "Search...";
  };

  const getEmptyText = () => {
    return language === "zh-TW" ? "找不到結果" : language === "zh-CN" ? "找不到结果" : "No results found.";
  };

  // Get auto-save status text
  const getAutoSaveStatusText = () => {
    switch (autoSaveStatus) {
      case "saving":
        return language === "zh-TW" ? "儲存中..." : language === "zh-CN" ? "保存中..." : "Saving...";
      case "saved":
        return language === "zh-TW" ? "已自動儲存" : language === "zh-CN" ? "已自动保存" : "Auto-saved";
      case "unsaved":
        return language === "zh-TW" ? "未儲存的變更" : language === "zh-CN" ? "未保存的更改" : "Unsaved changes";
    }
  };

  if (authLoading || jobLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-8">
          <div className="max-w-3xl mx-auto">
            <Card>
              <CardContent className="p-8">
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span>{language === "zh-TW" ? "載入中..." : language === "zh-CN" ? "加载中..." : "Loading..."}</span>
                </div>
              </CardContent>
            </Card>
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
            {language === "zh-TW" ? "請登入以編輯職位。" : language === "zh-CN" ? "请登录以编辑职位。" : "Please sign in to edit the job."}
          </p>
          <a href={getLoginUrl()}>
            <Button>{language === "zh-TW" ? "登入" : language === "zh-CN" ? "登录" : "Sign In"}</Button>
          </a>
        </div>
      </div>
    );
  }

  if (jobError || !job) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-16 text-center">
          <Briefcase className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">
            {language === "zh-TW" ? "找不到職位" : language === "zh-CN" ? "找不到职位" : "Job Not Found"}
          </h1>
          <p className="text-muted-foreground mb-6">
            {language === "zh-TW" ? "此職位不存在或已被刪除。" : language === "zh-CN" ? "此职位不存在或已被删除。" : "This job does not exist or has been deleted."}
          </p>
          <Link href="/client/dashboard">
            <Button>{language === "zh-TW" ? "返回控制台" : language === "zh-CN" ? "返回控制台" : "Back to Dashboard"}</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Check if user is the job owner
  if (job.job.clientId !== user?.id) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-16 text-center">
          <Briefcase className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">
            {language === "zh-TW" ? "無權限" : language === "zh-CN" ? "无权限" : "Not Authorized"}
          </h1>
          <p className="text-muted-foreground mb-6">
            {language === "zh-TW" ? "您無權編輯此職位。" : language === "zh-CN" ? "您无权编辑此职位。" : "You are not authorized to edit this job."}
          </p>
          <Link href="/client/dashboard">
            <Button>{language === "zh-TW" ? "返回控制台" : language === "zh-CN" ? "返回控制台" : "Back to Dashboard"}</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Draft Recovery Dialog */}
      <AlertDialog open={showDraftRecoveryDialog} onOpenChange={setShowDraftRecoveryDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {language === "zh-TW" ? "發現未儲存的草稿" : language === "zh-CN" ? "发现未保存的草稿" : "Unsaved Draft Found"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {language === "zh-TW" 
                ? "您有一個未儲存的草稿。是否要恢復它？" 
                : language === "zh-CN" 
                ? "您有一个未保存的草稿。是否要恢复它？" 
                : "You have an unsaved draft. Would you like to recover it?"}
              {pendingDraft && (
                <span className="block mt-2 text-xs text-muted-foreground">
                  {language === "zh-TW" ? "儲存於：" : language === "zh-CN" ? "保存于：" : "Saved at: "}
                  {new Date(pendingDraft.savedAt).toLocaleString()}
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleDiscardDraft}>
              {language === "zh-TW" ? "捨棄草稿" : language === "zh-CN" ? "舍弃草稿" : "Discard Draft"}
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleRecoverDraft}>
              {language === "zh-TW" ? "恢復草稿" : language === "zh-CN" ? "恢复草稿" : "Recover Draft"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="container py-8">
        <div className="max-w-3xl mx-auto">
          {/* Back Button */}
          <Link href="/client/dashboard">
            <Button variant="ghost" className="mb-6 gap-2">
              <ArrowLeft className="w-4 h-4" />
              {language === "zh-TW" ? "返回控制台" : language === "zh-CN" ? "返回控制台" : "Back to Dashboard"}
            </Button>
          </Link>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>
                    {language === "zh-TW" ? "編輯職位" : language === "zh-CN" ? "编辑职位" : "Edit Job"}
                  </CardTitle>
                  <CardDescription>
                    {language === "zh-TW" 
                      ? "更新職位詳細資訊。" 
                      : language === "zh-CN" 
                      ? "更新职位详细信息。" 
                      : "Update the job details."}
                  </CardDescription>
                </div>
                {/* Auto-save indicator */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  {autoSaveStatus === "saving" && (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{getAutoSaveStatusText()}</span>
                    </>
                  )}
                  {autoSaveStatus === "saved" && (
                    <>
                      <Cloud className="w-4 h-4 text-green-500" />
                      <span className="text-green-600">{getAutoSaveStatusText()}</span>
                    </>
                  )}
                  {autoSaveStatus === "unsaved" && (
                    <>
                      <CloudOff className="w-4 h-4 text-yellow-500" />
                      <span className="text-yellow-600">{getAutoSaveStatusText()}</span>
                    </>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Title */}
                <div className="space-y-2">
                  <Label htmlFor="title">
                    {language === "zh-TW" ? "職位名稱 *" : language === "zh-CN" ? "职位名称 *" : "Job Title *"}
                  </Label>
                  <Input
                    id="title"
                    placeholder={language === "zh-TW" ? "例如：資深React開發工程師" : language === "zh-CN" ? "例如：资深React开发工程师" : "e.g., Senior React Developer"}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                {/* Category Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>
                      {language === "zh-TW" ? "職位類別 *" : language === "zh-CN" ? "职位类别 *" : "Job Category *"}
                    </Label>
                    <SearchableSelect
                      options={jobCategoryOptions}
                      value={category}
                      onValueChange={handleCategoryChange}
                      placeholder={language === "zh-TW" ? "選擇類別" : language === "zh-CN" ? "选择类别" : "Select a category"}
                      searchPlaceholder={getSearchPlaceholder()}
                      emptyText={getEmptyText()}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>
                      {language === "zh-TW" ? "子類別（選填）" : language === "zh-CN" ? "子类别（选填）" : "Sub-Category (Optional)"}
                    </Label>
                    <SearchableSelect
                      options={subCategoryOptions}
                      value={subCategory}
                      onValueChange={setSubCategory}
                      placeholder={category 
                        ? (language === "zh-TW" ? "選擇子類別" : language === "zh-CN" ? "选择子类别" : "Select a sub-category")
                        : (language === "zh-TW" ? "請先選擇類別" : language === "zh-CN" ? "请先选择类别" : "Select category first")}
                      searchPlaceholder={getSearchPlaceholder()}
                      emptyText={getEmptyText()}
                      disabled={!category || availableSubCategories.length === 0}
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description">
                    {language === "zh-TW" ? "職位描述 *" : language === "zh-CN" ? "职位描述 *" : "Job Description *"}
                  </Label>
                  <Textarea
                    id="description"
                    placeholder={language === "zh-TW" 
                      ? "描述工作內容、職責和您的期望..." 
                      : language === "zh-CN" 
                      ? "描述工作内容、职责和您的期望..." 
                      : "Describe the job, responsibilities, and what you're looking for..."}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={5}
                    required
                  />
                </div>

                {/* Requirements */}
                <div className="space-y-2">
                  <Label htmlFor="requirements">
                    {language === "zh-TW" ? "要求" : language === "zh-CN" ? "要求" : "Requirements"}
                  </Label>
                  <Textarea
                    id="requirements"
                    placeholder={language === "zh-TW" 
                      ? "列出具體要求、資格或經驗需求..." 
                      : language === "zh-CN" 
                      ? "列出具体要求、资格或经验需求..." 
                      : "List specific requirements, qualifications, or experience needed..."}
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    rows={3}
                  />
                </div>

                {/* Budget */}
                <div className="space-y-2">
                  <Label>
                    {language === "zh-TW" ? "預算" : language === "zh-CN" ? "预算" : "Budget"}
                  </Label>
                  <div className="grid grid-cols-4 gap-4">
                    <div>
                      <Select value={currency} onValueChange={setCurrency}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {currencies.map((curr) => (
                            <SelectItem key={curr.code} value={curr.code}>
                              {curr.code} ({curr.symbol})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Input
                        type="number"
                        placeholder={language === "zh-TW" ? "最低" : language === "zh-CN" ? "最低" : "Min"}
                        value={budgetMin}
                        onChange={(e) => setBudgetMin(e.target.value)}
                      />
                    </div>
                    <div>
                      <Input
                        type="number"
                        placeholder={language === "zh-TW" ? "最高" : language === "zh-CN" ? "最高" : "Max"}
                        value={budgetMax}
                        onChange={(e) => setBudgetMax(e.target.value)}
                      />
                    </div>
                    <Select value={budgetType} onValueChange={(v) => setBudgetType(v as "hourly" | "fixed")}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fixed">
                          {language === "zh-TW" ? "固定價格" : language === "zh-CN" ? "固定价格" : "Fixed Price"}
                        </SelectItem>
                        <SelectItem value="hourly">
                          {language === "zh-TW" ? "時薪" : language === "zh-CN" ? "时薪" : "Hourly Rate"}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Location */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location">
                      {language === "zh-TW" ? "地點" : language === "zh-CN" ? "地点" : "Location"}
                    </Label>
                    <Input
                      id="location"
                      placeholder={language === "zh-TW" ? "例如：香港" : language === "zh-CN" ? "例如：香港" : "e.g., Hong Kong"}
                      value={location}
                      onChange={(e) => setJobLocation(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>
                      {language === "zh-TW" ? "工作類型" : language === "zh-CN" ? "工作类型" : "Work Type"}
                    </Label>
                    <Select value={locationType} onValueChange={(v) => setLocationType(v as "remote" | "onsite" | "hybrid")}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="remote">
                          {language === "zh-TW" ? "遠端" : language === "zh-CN" ? "远程" : "Remote"}
                        </SelectItem>
                        <SelectItem value="onsite">
                          {language === "zh-TW" ? "現場" : language === "zh-CN" ? "现场" : "On-site"}
                        </SelectItem>
                        <SelectItem value="hybrid">
                          {language === "zh-TW" ? "混合" : language === "zh-CN" ? "混合" : "Hybrid"}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Duration */}
                <div className="space-y-2">
                  <Label htmlFor="duration">
                    {language === "zh-TW" ? "預計時長" : language === "zh-CN" ? "预计时长" : "Estimated Duration"}
                  </Label>
                  <Input
                    id="duration"
                    placeholder={language === "zh-TW" ? "例如：2-3個月" : language === "zh-CN" ? "例如：2-3个月" : "e.g., 2-3 months"}
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                  />
                </div>

                {/* Submit */}
                <div className="flex gap-4 pt-4">
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={updateJobMutation.isPending}
                  >
                    {updateJobMutation.isPending 
                      ? (language === "zh-TW" ? "更新中..." : language === "zh-CN" ? "更新中..." : "Updating...") 
                      : (language === "zh-TW" ? "更新職位" : language === "zh-CN" ? "更新职位" : "Update Job")}
                  </Button>
                  <Link href="/client/dashboard">
                    <Button type="button" variant="outline">
                      {language === "zh-TW" ? "取消" : language === "zh-CN" ? "取消" : "Cancel"}
                    </Button>
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
