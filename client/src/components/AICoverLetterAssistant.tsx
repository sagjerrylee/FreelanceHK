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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sparkles, Loader2, Wand2, RefreshCw, Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

interface AICoverLetterAssistantProps {
  jobTitle: string;
  jobDescription: string;
  jobRequirements?: string;
  requiredSkills?: string[];
  freelancerTitle?: string;
  freelancerSkills?: string[];
  freelancerExperience?: string;
  currentCoverLetter: string;
  onApply: (coverLetter: string) => void;
  maxLength?: number;
}

export function AICoverLetterAssistant({
  jobTitle,
  jobDescription,
  jobRequirements,
  requiredSkills,
  freelancerTitle,
  freelancerSkills,
  freelancerExperience,
  currentCoverLetter,
  onApply,
  maxLength = 1000,
}: AICoverLetterAssistantProps) {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [generatedCoverLetter, setGeneratedCoverLetter] = useState("");
  const [tone, setTone] = useState<"professional" | "friendly" | "enthusiastic" | "confident">("professional");
  const [improvementFocus, setImprovementFocus] = useState<"conciseness" | "impact" | "relevance" | "tone" | "all">("all");
  const [mode, setMode] = useState<"generate" | "improve">("generate");

  const generateMutation = trpc.ai.generateCoverLetter.useMutation({
    onSuccess: (data) => {
      setGeneratedCoverLetter(data.coverLetter);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const improveMutation = trpc.ai.improveCoverLetter.useMutation({
    onSuccess: (data) => {
      setGeneratedCoverLetter(data.coverLetter);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleGenerate = () => {
    generateMutation.mutate({
      jobTitle,
      jobDescription,
      jobRequirements,
      requiredSkills,
      freelancerTitle,
      freelancerSkills,
      freelancerExperience,
      tone,
      language: language as "en" | "zh-TW" | "zh-CN",
    });
  };

  const handleImprove = () => {
    if (!currentCoverLetter.trim()) {
      toast.error(
        language === "zh-TW"
          ? "請先輸入求職信內容"
          : language === "zh-CN"
          ? "请先输入求职信内容"
          : "Please enter a cover letter first"
      );
      return;
    }
    improveMutation.mutate({
      currentCoverLetter,
      jobTitle,
      jobDescription,
      improvementFocus,
      language: language as "en" | "zh-TW" | "zh-CN",
    });
  };

  const handleApply = () => {
    if (generatedCoverLetter.length > maxLength) {
      toast.error(
        language === "zh-TW"
          ? `求職信超過${maxLength}字符限制，請編輯後再套用`
          : language === "zh-CN"
          ? `求职信超过${maxLength}字符限制，请编辑后再应用`
          : `Cover letter exceeds ${maxLength} character limit. Please edit before applying.`
      );
      return;
    }
    onApply(generatedCoverLetter);
    setOpen(false);
    toast.success(
      language === "zh-TW"
        ? "已套用求職信"
        : language === "zh-CN"
        ? "已应用求职信"
        : "Cover letter applied"
    );
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedCoverLetter);
    toast.success(
      language === "zh-TW"
        ? "已複製到剪貼簿"
        : language === "zh-CN"
        ? "已复制到剪贴板"
        : "Copied to clipboard"
    );
  };

  const isLoading = generateMutation.isPending || improveMutation.isPending;

  const toneOptions = [
    { value: "professional", label: language === "zh-TW" ? "專業正式" : language === "zh-CN" ? "专业正式" : "Professional" },
    { value: "friendly", label: language === "zh-TW" ? "友善親切" : language === "zh-CN" ? "友善亲切" : "Friendly" },
    { value: "enthusiastic", label: language === "zh-TW" ? "熱情積極" : language === "zh-CN" ? "热情积极" : "Enthusiastic" },
    { value: "confident", label: language === "zh-TW" ? "自信穩重" : language === "zh-CN" ? "自信稳重" : "Confident" },
  ];

  const improvementOptions = [
    { value: "all", label: language === "zh-TW" ? "全面改進" : language === "zh-CN" ? "全面改进" : "All Areas" },
    { value: "conciseness", label: language === "zh-TW" ? "更簡潔" : language === "zh-CN" ? "更简洁" : "More Concise" },
    { value: "impact", label: language === "zh-TW" ? "更有影響力" : language === "zh-CN" ? "更有影响力" : "More Impact" },
    { value: "relevance", label: language === "zh-TW" ? "更相關" : language === "zh-CN" ? "更相关" : "More Relevant" },
    { value: "tone", label: language === "zh-TW" ? "改善語氣" : language === "zh-CN" ? "改善语气" : "Better Tone" },
  ];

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
            {language === "zh-TW"
              ? "AI 求職信助手"
              : language === "zh-CN"
              ? "AI 求职信助手"
              : "AI Cover Letter Assistant"}
          </DialogTitle>
          <DialogDescription>
            {language === "zh-TW"
              ? "讓 AI 幫您撰寫專業的求職信，根據職位要求和您的技能量身定制"
              : language === "zh-CN"
              ? "让 AI 帮您撰写专业的求职信，根据职位要求和您的技能量身定制"
              : "Let AI help you write a professional cover letter tailored to the job requirements and your skills"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Mode Toggle */}
          <div className="flex gap-2 p-1 bg-muted rounded-lg">
            <button
              type="button"
              onClick={() => setMode("generate")}
              className={cn(
                "flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors",
                mode === "generate"
                  ? "bg-background shadow-sm"
                  : "hover:bg-background/50"
              )}
            >
              {language === "zh-TW" ? "生成新的" : language === "zh-CN" ? "生成新的" : "Generate New"}
            </button>
            <button
              type="button"
              onClick={() => setMode("improve")}
              className={cn(
                "flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors",
                mode === "improve"
                  ? "bg-background shadow-sm"
                  : "hover:bg-background/50"
              )}
            >
              {language === "zh-TW" ? "改進現有" : language === "zh-CN" ? "改进现有" : "Improve Existing"}
            </button>
          </div>

          {/* Job Context Info */}
          <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg space-y-1">
            <p className="font-medium mb-1">
              {language === "zh-TW" ? "職位資訊：" : language === "zh-CN" ? "职位信息：" : "Job Context:"}
            </p>
            <p className="truncate">• {language === "zh-TW" ? "職位" : language === "zh-CN" ? "职位" : "Job"}: {jobTitle}</p>
            {requiredSkills && requiredSkills.length > 0 && (
              <p className="truncate">
                • {language === "zh-TW" ? "所需技能" : language === "zh-CN" ? "所需技能" : "Skills"}: {requiredSkills.slice(0, 3).join(", ")}
                {requiredSkills.length > 3 && ` +${requiredSkills.length - 3}`}
              </p>
            )}
          </div>

          {mode === "generate" ? (
            <>
              {/* Tone Selection */}
              <div className="space-y-2">
                <Label>
                  {language === "zh-TW" ? "語氣風格" : language === "zh-CN" ? "语气风格" : "Tone"}
                </Label>
                <Select value={tone} onValueChange={(v) => setTone(v as typeof tone)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {toneOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Generate Button */}
              <Button
                type="button"
                onClick={handleGenerate}
                disabled={isLoading}
                className="w-full gap-2"
              >
                {generateMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {language === "zh-TW" ? "生成中..." : language === "zh-CN" ? "生成中..." : "Generating..."}
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    {language === "zh-TW" ? "生成求職信" : language === "zh-CN" ? "生成求职信" : "Generate Cover Letter"}
                  </>
                )}
              </Button>
            </>
          ) : (
            <>
              {/* Improvement Focus */}
              <div className="space-y-2">
                <Label>
                  {language === "zh-TW" ? "改進重點" : language === "zh-CN" ? "改进重点" : "Improvement Focus"}
                </Label>
                <Select value={improvementFocus} onValueChange={(v) => setImprovementFocus(v as typeof improvementFocus)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {improvementOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Current Cover Letter Preview */}
              {currentCoverLetter && (
                <div className="space-y-2">
                  <Label className="text-muted-foreground">
                    {language === "zh-TW" ? "目前的求職信：" : language === "zh-CN" ? "当前的求职信：" : "Current Cover Letter:"}
                  </Label>
                  <div className="p-3 bg-muted/30 rounded-lg text-sm max-h-24 overflow-y-auto">
                    {currentCoverLetter}
                  </div>
                </div>
              )}

              {/* Improve Button */}
              <Button
                type="button"
                onClick={handleImprove}
                disabled={isLoading || !currentCoverLetter.trim()}
                className="w-full gap-2"
              >
                {improveMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {language === "zh-TW" ? "改進中..." : language === "zh-CN" ? "改进中..." : "Improving..."}
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    {language === "zh-TW" ? "改進求職信" : language === "zh-CN" ? "改进求职信" : "Improve Cover Letter"}
                  </>
                )}
              </Button>
            </>
          )}

          {/* Generated Result */}
          {generatedCoverLetter && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <Label>
                  {language === "zh-TW" ? "生成的求職信：" : language === "zh-CN" ? "生成的求职信：" : "Generated Cover Letter:"}
                </Label>
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "text-xs",
                    generatedCoverLetter.length > maxLength ? "text-destructive font-medium" : "text-muted-foreground"
                  )}>
                    {generatedCoverLetter.length}/{maxLength}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleCopy}
                    className="h-7 px-2"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
              <Textarea
                value={generatedCoverLetter}
                onChange={(e) => setGeneratedCoverLetter(e.target.value)}
                rows={8}
                className={cn(
                  "resize-none",
                  generatedCoverLetter.length > maxLength && "border-destructive"
                )}
              />
              {generatedCoverLetter.length > maxLength && (
                <p className="text-xs text-destructive">
                  {language === "zh-TW"
                    ? `超過字符限制 ${generatedCoverLetter.length - maxLength} 個字符`
                    : language === "zh-CN"
                    ? `超过字符限制 ${generatedCoverLetter.length - maxLength} 个字符`
                    : `Exceeds limit by ${generatedCoverLetter.length - maxLength} characters`}
                </p>
              )}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => mode === "generate" ? handleGenerate() : handleImprove()}
                  disabled={isLoading}
                  className="flex-1 gap-2"
                >
                  <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
                  {language === "zh-TW" ? "重新生成" : language === "zh-CN" ? "重新生成" : "Regenerate"}
                </Button>
                <Button
                  type="button"
                  onClick={handleApply}
                  disabled={generatedCoverLetter.length > maxLength}
                  className="flex-1 gap-2"
                >
                  <Check className="w-4 h-4" />
                  {language === "zh-TW" ? "套用此求職信" : language === "zh-CN" ? "应用此求职信" : "Use This Cover Letter"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
