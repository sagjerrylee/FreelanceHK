import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeftRight, Briefcase, User, Check } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function RoleSwitcher() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();

  const switchRoleMutation = trpc.user.switchRole.useMutation({
    onSuccess: (data) => {
      toast.success(t("role.switchSuccess"));
      // Invalidate user data to refresh the UI
      utils.auth.me.invalidate();
      // Redirect to appropriate dashboard
      if (data.newRole === "client") {
        setLocation("/client/dashboard");
      } else {
        setLocation("/freelancer/dashboard");
      }
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  if (!user || !user.userType) {
    return null;
  }

  const currentRole = user.userType;
  const targetRole = currentRole === "client" ? "freelancer" : "client";

  const handleSwitch = () => {
    switchRoleMutation.mutate({ targetRole });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2">
          <ArrowLeftRight className="w-4 h-4" />
          <Badge variant="secondary" className="text-xs font-normal">
            {currentRole === "client" ? t("role.client") : t("role.freelancer")}
          </Badge>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          {t("role.currentRole")}
        </DropdownMenuLabel>
        <DropdownMenuItem disabled className="cursor-default">
          {currentRole === "client" ? (
            <>
              <Briefcase className="w-4 h-4 mr-2" />
              {t("role.client")}
              <Check className="w-4 h-4 ml-auto text-primary" />
            </>
          ) : (
            <>
              <User className="w-4 h-4 mr-2" />
              {t("role.freelancer")}
              <Check className="w-4 h-4 ml-auto text-primary" />
            </>
          )}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleSwitch}
          disabled={switchRoleMutation.isPending}
          className="cursor-pointer"
        >
          {targetRole === "client" ? (
            <>
              <Briefcase className="w-4 h-4 mr-2" />
              {t("role.switchToClient")}
            </>
          ) : (
            <>
              <User className="w-4 h-4 mr-2" />
              {t("role.switchToFreelancer")}
            </>
          )}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
