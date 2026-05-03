import { QuickActionType } from "@/constants";
import { Card } from "./ui/card";
import { cn } from "@/lib/utils";

function ActionCard({ action, onClick }: { action: QuickActionType; onClick: () => void }) {
  const Icon = action.icon;

  return (
    <Card
      className={cn(
        "group relative overflow-hidden border-border/60 transition-all duration-300 hover:shadow-md cursor-pointer",
        action.cardHoverClass ?? "hover:border-primary/30"
      )}
      onClick={onClick}
    >
      <div
        className={`absolute inset-0 bg-gradient-to-br ${action.gradient} opacity-100 group-hover:opacity-70 transition-opacity duration-300`}
      />

      <div className="relative p-6 size-full">
        <div className="space-y-4">
          <div
            className={`flex size-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${action.iconWrapperClass}`}
          >
            <Icon className="size-6" strokeWidth={2} />
          </div>

          <div className="space-y-1.5">
            <h3 className="font-semibold text-lg tracking-tight text-foreground transition-colors">
              {action.title}
            </h3>
            <p className="text-sm text-muted-foreground leading-snug">{action.description}</p>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default ActionCard;
