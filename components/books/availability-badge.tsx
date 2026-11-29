import { Badge } from "@/components/ui/badge";
import { cn } from "cn";

type AvailabilityBadgeProps = {
  availableCopies: number;
  className?: string;
  showCount?: boolean;
};

export function AvailabilityBadge({
  availableCopies,
  className,
  showCount = false,
}: AvailabilityBadgeProps) {
  const available = availableCopies > 0;

  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent font-medium",
        available
          ? "bg-sage-100 text-sage-800"
          : "bg-honey-100 text-honey-600",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          available ? "bg-sage-500" : "bg-honey-500"
        )}
      />
      {available ? "Available" : "Unavailable"}
      {showCount ? (
        <span className="text-current/70">· {availableCopies} left</span>
      ) : null}
    </Badge>
  );
}
