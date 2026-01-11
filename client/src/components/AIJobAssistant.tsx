import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sparkles, Loader2, Wand2, Check, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

interface AIJobAssistantProps {
  mode: "title" | "description";
  currentTitle?: string;
  currentDescription?: string;
  category?: string;
  subCategory?: string;
  skills?: string[];
  budgetRange?: string;
  locationType?: "remote" | "onsite" | "hybrid";
  duration?: string;
  onSelect: (value: string) => void;
}

export function AIJobAssistant({
  mode,
  currentTitle = "",
  currentDescription = "",
  category,
  subCategory,
  skills = [],
  budgetRange,
  locationType,
  duration,
  onSelect,
}: AIJobAssistantProps) {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [keywords, setKeywords] = useState("");
  const [additionalContext, setAdditionalContext] = useState("");
  const [generatedTitles, setGeneratedTitles] = useState<string[]>([]);
  const [generatedDescription, setGeneratedDescription] = useState("");
  const [improvementFocus, setImprovementFocus] = useState<"clarity" | "engagement" | "detail" | "professionalism" | "all">("all");
  const [isImproving, setIsImproving] = useState(false);

  const suggestTitlesMutation = trpc.ai.suggestJobTitles.useMutation({
    onSuccess: (data) => {
      setGeneratedTitles(data.titles);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const generateDescriptionMutation = trpc.ai.generateJobDescription.useMutation({
    onSuccess: (data) => {
      setGeneratedDescription(data.description);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const improveDescriptionMutation = trpc.ai.improveJobDescription.useMutation({
    onSuccess: (data) => {
      setGeneratedDescription(data.description);
      setIsImproving(false);
    },
    onError: (error) => {
      toast.error(error.message);
      setIsImproving(false);
    },
  });

  const handleGenerateTitles = () => {
    suggestTitlesMutation.mutate({
      category,
      subCategory,
      keywords: keywords || undefined,
      language: language as "en" | "zh-TW" | "zh-CN",
    });
  };

  const handleGenerateDescription = () => {
    generateDescriptionMutation.mutate({
      title: currentTitle || "Untitled Job",
      category,
      subCategory,
      skills,
      budgetRange,
      locationType,
      duration,
      additionalContext: additionalContext || undefined,
      language: language as "en" | "zh-TW" | "zh-CN",
    });
  };

  const handleImproveDescription = () => {
    if (!currentDescription.trim()) {
      toast.error(
        language === "zh-TW"
          ? "請先輸入職位描述"
          : language === "zh-CN"
          ? "请先输入职位描述"
          : "Please enter a job description first"
      );
      return;
    }
    setIsImproving(true);
    improveDescriptionMutation.mutate({
      currentDescription,
      title: currentTitle,
      improvementFocus,
      language: language as "en" | "zh-TW" | "zh-CN",
    });
  };

  const handleSelectTitle = (title: string) => {
    onSelect(title);
    setOpen(false);
    toast.success(
      language === "zh-TW"
        ? "已套用職位名稱"
        : language === "zh-CN"
        ? "已应用职位名称"
        : "Job title applied"
    );
  };

  const handleSelectDescription = () => {
    onSelect(generatedDescription);
    setOpen(false);
    toast.success(
      language === "zh-TW"
        ? "已套用職位描述"
        : language === "zh-CN"
        ? "已应用职位描述"
        : "Job description applied"
    );
  };

  const isLoading = suggestTitlesMutation.isPending || generateDescriptionMutation.isPending || improveDescriptionMutation.isPending;

  const getDialogTitle = () => {
    if (mode === "title") {
      return language === "zh-TW"
        ? "AI 職位名稱助手"
        : language === "zh-CN"
        ? "AI 职位名称助手"
        : "AI Job Title Assistant";
    }
    return language === "zh-TW"
      ? "AI 職位描述助手"
      : language === "zh-CN"
      ? "AI 职位描述助手"
      : "AI Job Description Assistant";
  };

  const getDialogDescription = () => {
    if (mode === "title") {
      return language === "zh-TW"
        ? "讓 AI 幫您生成吸引人的職位名稱"
        : language === "zh-CN"
        ? "让 AI 帮您生成吸引人的职位名称"
        : "Let AI help you generate compelling job titles";
    }
    return language === "zh-TW"
      ? "讓 AI 幫您撰寫專業的職位描述"
      : language === "zh-CN"
      ? "让 AI 帮您撰写专业的职位描述"
      : "Let AI help you write a professional job description";
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5 text-primary hover:text-primary"
        >
          <Sparkles className="w-3.5 h-3.5" />
          {language === "zh-TW" ? "AI 助手" : language === "zh-CN" ? "AI 助手" : "AI Assist"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            {getDialogTitle()}
          </DialogTitle>
          <DialogDescription>{getDialogDescription()}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {mode === "title" && (
            <>
              {/* Keywords Input */}
              <div className="space-y-2">
                <Label>
                  {language === "zh-TW"
                    ? "關鍵字或額外說明（選填）"
                    : language === "zh-CN"
                    ? "关键字或额外说明（选填）"
                    : "Keywords or Additional Context (Optional)"}
                </Label>
                <Input
                  placeholder={
                    language === "zh-TW"
                      ? "例如：React、電商、初創公司..."
                      : language === "zh-CN"
                      ? "例如：React、电商、初创公司..."
                      : "e.g., React, e-commerce, startup..."
                  }
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                />
              </div>

              {/* Context Info */}
              {(category || subCategory) && (
                <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                  <p className="font-medium mb-1">
                    {language === "zh-TW" ? "目前選擇：" : language === "zh-CN" ? "当前选择：" : "Current Selection:"}
                  </p>
                  {category && <p>• {language === "zh-TW" ? "類別" : language === "zh-CN" ? "类别" : "Category"}: {category}</p>}
                  {subCategory && <p>• {language === "zh-TW" ? "子類別" : language === "zh-CN" ? "子类别" : "Sub-category"}: {subCategory}</p>}
                </div>
              )}

              {/* Generate Button */}
              <Button
                type="button"
                onClick={handleGenerateTitles}
                disabled={isLoading}
                className="w-full gap-2"
              >
                {suggestTitlesMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {language === "zh-TW" ? "生成中..." : language === "zh-CN" ? "生成中..." : "Generating..."}
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    {language === "zh-TW" ? "生成職位名稱建議" : language === "zh-CN" ? "生成职位名称建议" : "Generate Title Suggestions"}
                  </>
                )}
              </Button>

              {/* Generated Titles */}
              {generatedTitles.length > 0 && (
                <div className="space-y-2">
                  <Label>
                    {language === "zh-TW" ? "建議的職位名稱：" : language === "zh-CN" ? "建议的职位名称：" : "Suggested Titles:"}
                  </Label>
                  <div className="space-y-2">
                    {generatedTitles.map((title, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => handleSelectTitle(title)}
                        className={cn(
                          "w-full text-left p-3 rounded-lg border transition-colors",
                          "hover:bg-primary/5 hover:border-primary/50",
                          "flex items-center justify-between group"
                        )}
                      >
                        <span>{title}</span>
                        <Check className="w-4 h-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {mode === "description" && (
            <>
              {/* Additional Context */}
              <div className="space-y-2">
                <Label>
                  {language === "zh-TW"
                    ? "額外說明（選填）"
                    : language === "zh-CN"
                    ? "额外说明（选填）"
                    : "Additional Context (Optional)"}
                </Label>
                <Textarea
                  placeholder={
                    language === "zh-TW"
                      ? "描述任何特殊要求、公司文化或項目背景..."
                      : language === "zh-CN"
                      ? "描述任何特殊要求、公司文化或项目背景..."
                      : "Describe any special requirements, company culture, or project background..."
                  }
                  value={additionalContext}
                  onChange={(e) => setAdditionalContext(e.target.value)}
                  rows={3}
                />
              </div>

              {/* Context Info */}
              <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg space-y-1">
                <p className="font-medium mb-1">
                  {language === "zh-TW" ? "將根據以下資訊生成：" : language === "zh-CN" ? "将根据以下信息生成：" : "Will generate based on:"}
                </p>
                {currentTitle && <p>• {language === "zh-TW" ? "職位名稱" : language === "zh-CN" ? "职位名称" : "Title"}: {currentTitle}</p>}
                {category && <p>• {language === "zh-TW" ? "類別" : language === "zh-CN" ? "类别" : "Category"}: {category}</p>}
                {skills.length > 0 && <p>• {language === "zh-TW" ? "技能" : language === "zh-CN" ? "技能" : "Skills"}: {skills.join(", ")}</p>}
                {locationType && <p>• {language === "zh-TW" ? "工作類型" : language === "zh-CN" ? "工作类型" : "Work Type"}: {locationType}</p>}
              </div>

              {/* Generate/Improve Buttons */}
              <div className="flex gap-2">
                <Button
                  type="button"
                  onClick={handleGenerateDescription}
                  disabled={isLoading}
                  className="flex-1 gap-2"
                >
                  {generateDescriptionMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {language === "zh-TW" ? "生成中..." : language === "zh-CN" ? "生成中..." : "Generating..."}
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" />
                      {language === "zh-TW" ? "生成新描述" : language === "zh-CN" ? "生成新描述" : "Generate New"}
                    </>
                  )}
                </Button>

                {currentDescription && (
                  <div className="flex gap-2">
                    <Select value={improvementFocus} onValueChange={(v) => setImprovementFocus(v as any)}>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">
                          {language === "zh-TW" ? "全面改進" : language === "zh-CN" ? "全面改进" : "All"}
                        </SelectItem>
                        <SelectItem value="clarity">
                          {language === "zh-TW" ? "清晰度" : language === "zh-CN" ? "清晰度" : "Clarity"}
                        </SelectItem>
                        <SelectItem value="engagement">
                          {language === "zh-TW" ? "吸引力" : language === "zh-CN" ? "吸引力" : "Engagement"}
                        </SelectItem>
                        <SelectItem value="detail">
                          {language === "zh-TW" ? "詳細度" : language === "zh-CN" ? "详细度" : "Detail"}
                        </SelectItem>
                        <SelectItem value="professionalism">
                          {language === "zh-TW" ? "專業度" : language === "zh-CN" ? "专业度" : "Professional"}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleImproveDescription}
                      disabled={isLoading}
                      className="gap-2"
                    >
                      {improveDescriptionMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <RefreshCw className="w-4 h-4" />
                      )}
                      {language === "zh-TW" ? "改進現有" : language === "zh-CN" ? "改进现有" : "Improve"}
                    </Button>
                  </div>
                )}
              </div>

              {/* Generated Description */}
              {generatedDescription && (
                <div className="space-y-2">
                  <Label>
                    {language === "zh-TW" ? "生成的描述：" : language === "zh-CN" ? "生成的描述：" : "Generated Description:"}
                  </Label>
                  <div className="border rounded-lg p-4 bg-muted/30 max-h-[300px] overflow-y-auto">
                    <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                      {generatedDescription}
                    </div>
                  </div>
                  <Button
                    type="button"
                    onClick={handleSelectDescription}
                    className="w-full gap-2"
                  >
                    <Check className="w-4 h-4" />
                    {language === "zh-TW" ? "使用此描述" : language === "zh-CN" ? "使用此描述" : "Use This Description"}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
