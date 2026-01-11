import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  type: "applications" | "messages" | "saved-jobs" | "jobs" | "notifications";
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  className?: string;
}

// SVG illustrations for different empty states
const illustrations = {
  applications: (
    <svg viewBox="0 0 200 150" className="w-48 h-36 text-muted-foreground/30">
      <rect x="30" y="20" width="140" height="100" rx="8" fill="currentColor" opacity="0.3" />
      <rect x="45" y="35" width="80" height="8" rx="2" fill="currentColor" opacity="0.5" />
      <rect x="45" y="50" width="110" height="6" rx="2" fill="currentColor" opacity="0.4" />
      <rect x="45" y="62" width="90" height="6" rx="2" fill="currentColor" opacity="0.4" />
      <rect x="45" y="80" width="60" height="20" rx="4" fill="currentColor" opacity="0.5" />
      <circle cx="150" cy="90" r="25" fill="currentColor" opacity="0.2" />
      <path d="M140 90 L148 98 L162 82" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
    </svg>
  ),
  messages: (
    <svg viewBox="0 0 200 150" className="w-48 h-36 text-muted-foreground/30">
      <rect x="20" y="30" width="120" height="80" rx="8" fill="currentColor" opacity="0.3" />
      <rect x="35" y="45" width="60" height="6" rx="2" fill="currentColor" opacity="0.5" />
      <rect x="35" y="57" width="90" height="6" rx="2" fill="currentColor" opacity="0.4" />
      <rect x="35" y="69" width="70" height="6" rx="2" fill="currentColor" opacity="0.4" />
      <rect x="60" y="50" width="120" height="80" rx="8" fill="currentColor" opacity="0.25" />
      <rect x="75" y="65" width="60" height="6" rx="2" fill="currentColor" opacity="0.5" />
      <rect x="75" y="77" width="90" height="6" rx="2" fill="currentColor" opacity="0.4" />
      <rect x="75" y="89" width="70" height="6" rx="2" fill="currentColor" opacity="0.4" />
      <circle cx="170" cy="45" r="15" fill="currentColor" opacity="0.4" />
      <text x="170" y="50" textAnchor="middle" fontSize="14" fill="white" fontWeight="bold">0</text>
    </svg>
  ),
  "saved-jobs": (
    <svg viewBox="0 0 200 150" className="w-48 h-36 text-muted-foreground/30">
      <path d="M100 20 L120 60 L165 65 L130 95 L140 140 L100 115 L60 140 L70 95 L35 65 L80 60 Z" fill="currentColor" opacity="0.3" />
      <path d="M100 35 L112 58 L138 62 L118 80 L124 105 L100 92 L76 105 L82 80 L62 62 L88 58 Z" fill="currentColor" opacity="0.2" />
      <circle cx="100" cy="75" r="20" fill="currentColor" opacity="0.4" />
      <rect x="90" y="68" width="20" height="14" rx="2" fill="white" opacity="0.8" />
      <rect x="95" y="60" width="10" height="10" rx="1" fill="white" opacity="0.8" />
    </svg>
  ),
  jobs: (
    <svg viewBox="0 0 200 150" className="w-48 h-36 text-muted-foreground/30">
      <rect x="40" y="40" width="120" height="80" rx="8" fill="currentColor" opacity="0.3" />
      <rect x="55" y="55" width="90" height="8" rx="2" fill="currentColor" opacity="0.5" />
      <rect x="55" y="70" width="70" height="6" rx="2" fill="currentColor" opacity="0.4" />
      <rect x="55" y="85" width="50" height="20" rx="4" fill="currentColor" opacity="0.5" />
      <circle cx="140" cy="95" r="20" fill="currentColor" opacity="0.2" />
      <path d="M130 95 L140 105 L155 85" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
      <circle cx="60" cy="30" r="8" fill="currentColor" opacity="0.2" />
      <circle cx="150" cy="35" r="6" fill="currentColor" opacity="0.2" />
      <circle cx="170" cy="60" r="4" fill="currentColor" opacity="0.2" />
    </svg>
  ),
  notifications: (
    <svg viewBox="0 0 200 150" className="w-48 h-36 text-muted-foreground/30">
      <path d="M100 20 C70 20 50 45 50 75 L50 95 L40 105 L40 110 L160 110 L160 105 L150 95 L150 75 C150 45 130 20 100 20" fill="currentColor" opacity="0.3" />
      <ellipse cx="100" cy="125" rx="15" ry="10" fill="currentColor" opacity="0.4" />
      <circle cx="140" cy="40" r="20" fill="currentColor" opacity="0.4" />
      <text x="140" y="46" textAnchor="middle" fontSize="16" fill="white" fontWeight="bold">0</text>
    </svg>
  ),
};

export default function EmptyState({
  type,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-12 px-4 text-center", className)}>
      <div className="mb-6">
        {illustrations[type]}
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-sm mb-6">{description}</p>
      {actionLabel && (actionHref || onAction) && (
        actionHref ? (
          <Link href={actionHref}>
            <Button>{actionLabel}</Button>
          </Link>
        ) : (
          <Button onClick={onAction}>{actionLabel}</Button>
        )
      )}
    </div>
  );
}
