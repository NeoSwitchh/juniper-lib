import { checkPasswordStrength } from "@/lib/services/auth"
import { cn } from "@/lib/utils"

const barColors = ["bg-destructive", "bg-destructive", "bg-amber-500", "bg-lime-500", "bg-emerald-500"]

/** 4-segment password strength meter with label and suggestions. */
export function PasswordStrengthMeter({ password }: { password: string }) {
  const { score, label, suggestions } = checkPasswordStrength(password)
  const empty = password.length === 0

  return (
    <div className="space-y-1.5" aria-live="polite" data-testid="password-strength">
      <div className="flex gap-1" role="meter" aria-valuemin={0} aria-valuemax={4} aria-valuenow={score} aria-label="Password strength">
        {[1, 2, 3, 4].map((segment) => (
          <div
            key={segment}
            className={cn(
              "h-1.5 flex-1 rounded-full bg-muted transition-colors",
              !empty && score >= segment && barColors[score]
            )}
          />
        ))}
      </div>
      {!empty && (
        <>
          <p className="text-xs">
            Strength: <span className="font-medium">{label}</span>
          </p>
          {suggestions.length > 0 && (
            <ul className="list-inside list-disc text-xs text-muted-foreground">
              {suggestions.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}
