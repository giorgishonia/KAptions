import { Badge } from "@/components/ui/badge";
import { LANGUAGE_MAP } from "@/types/movie";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface LanguageBadgeProps {
  code: string;
  variant?: "default" | "ka" | "en";
  className?: string;
  showLabel?: boolean;
}

export const LanguageBadge = ({ code, variant, className, showLabel = false }: LanguageBadgeProps) => {
  const fullLabel = LANGUAGE_MAP[code] || code.toUpperCase();
  const shortLabel = code.toUpperCase();
  const displayLabel = showLabel ? fullLabel : shortLabel;
  
  const variantClass = variant === "ka" 
    ? "bg-[hsl(var(--badge-ka))] text-[hsl(var(--badge-ka-foreground))] hover:bg-[hsl(var(--badge-ka))]" 
    : variant === "en"
    ? "bg-[hsl(var(--badge-en))] text-[hsl(var(--badge-en-foreground))] hover:bg-[hsl(var(--badge-en))]"
    : "";

  const badge = (
    <Badge variant={variant === "ka" || variant === "en" ? "default" : "secondary"} className={`${variantClass} ${className}`}>
      {displayLabel}
    </Badge>
  );

  if (showLabel) return badge;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {badge}
        </TooltipTrigger>
        <TooltipContent>
          <p>{fullLabel}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
