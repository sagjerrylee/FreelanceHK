import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

const translations = {
  en: {
    save: "Save",
    saved: "Saved",
    saveJob: "Save Job",
    unsaveJob: "Remove from Saved",
    jobSaved: "Job saved to your list",
    jobUnsaved: "Job removed from saved list",
  },
  "zh-TW": {
    save: "收藏",
    saved: "已收藏",
    saveJob: "收藏工作",
    unsaveJob: "取消收藏",
    jobSaved: "工作已加入收藏",
    jobUnsaved: "工作已從收藏中移除",
  },
  "zh-CN": {
    save: "收藏",
    saved: "已收藏",
    saveJob: "收藏工作",
    unsaveJob: "取消收藏",
    jobSaved: "工作已加入收藏",
    jobUnsaved: "工作已从收藏中移除",
  },
};

interface SaveJobButtonProps {
  jobId: number;
  variant?: "icon" | "button" | "compact";
  className?: string;
  showLabel?: boolean;
}

export default function SaveJobButton({
  jobId,
  variant = "icon",
  className,
  showLabel = true,
}: SaveJobButtonProps) {
  const { language } = useLanguage();
  const t = translations[language];
  const utils = trpc.useUtils();

  const { data: savedIds = [], isLoading: isLoadingSaved } = trpc.savedJobs.savedIds.useQuery();
  const isSaved = savedIds.includes(jobId);

  const saveMutation = trpc.savedJobs.save.useMutation({
    onMutate: async ({ jobId }) => {
      // Optimistic update
      await utils.savedJobs.savedIds.cancel();
      const previousIds = utils.savedJobs.savedIds.getData();
      utils.savedJobs.savedIds.setData(undefined, (old) => [...(old || []), jobId]);
      return { previousIds };
    },
    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousIds) {
        utils.savedJobs.savedIds.setData(undefined, context.previousIds);
      }
      toast.error("Failed to save job");
    },
    onSuccess: () => {
      toast.success(t.jobSaved);
    },
    onSettled: () => {
      utils.savedJobs.savedIds.invalidate();
      utils.savedJobs.list.invalidate();
    },
  });

  const unsaveMutation = trpc.savedJobs.unsave.useMutation({
    onMutate: async ({ jobId }) => {
      // Optimistic update
      await utils.savedJobs.savedIds.cancel();
      const previousIds = utils.savedJobs.savedIds.getData();
      utils.savedJobs.savedIds.setData(undefined, (old) => (old || []).filter((id) => id !== jobId));
      return { previousIds };
    },
    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousIds) {
        utils.savedJobs.savedIds.setData(undefined, context.previousIds);
      }
      toast.error("Failed to unsave job");
    },
    onSuccess: () => {
      toast.success(t.jobUnsaved);
    },
    onSettled: () => {
      utils.savedJobs.savedIds.invalidate();
      utils.savedJobs.list.invalidate();
    },
  });

  const isLoading = saveMutation.isPending || unsaveMutation.isPending || isLoadingSaved;

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isLoading) return;
    
    if (isSaved) {
      unsaveMutation.mutate({ jobId });
    } else {
      saveMutation.mutate({ jobId });
    }
  };

  if (variant === "icon") {
    return (
      <Button
        variant="ghost"
        size="icon"
        onClick={handleClick}
        disabled={isLoading}
        className={cn(
          "transition-colors",
          isSaved ? "text-primary hover:text-primary/80" : "text-muted-foreground hover:text-primary",
          className
        )}
        title={isSaved ? t.unsaveJob : t.saveJob}
      >
        {isLoading ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : isSaved ? (
          <BookmarkCheck className="w-5 h-5" />
        ) : (
          <Bookmark className="w-5 h-5" />
        )}
      </Button>
    );
  }

  if (variant === "compact") {
    return (
      <Button
        variant={isSaved ? "secondary" : "outline"}
        size="sm"
        onClick={handleClick}
        disabled={isLoading}
        className={cn("gap-1.5", className)}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : isSaved ? (
          <BookmarkCheck className="w-4 h-4" />
        ) : (
          <Bookmark className="w-4 h-4" />
        )}
        {showLabel && (isSaved ? t.saved : t.save)}
      </Button>
    );
  }

  // Full button variant
  return (
    <Button
      variant={isSaved ? "secondary" : "outline"}
      onClick={handleClick}
      disabled={isLoading}
      className={cn("gap-2", className)}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : isSaved ? (
        <BookmarkCheck className="w-4 h-4" />
      ) : (
        <Bookmark className="w-4 h-4" />
      )}
      {showLabel && (isSaved ? t.saved : t.saveJob)}
    </Button>
  );
}
