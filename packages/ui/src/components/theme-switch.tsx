import { ToggleGroup, ToggleGroupItem } from "@defeat/ui/components/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@defeat/ui/components/tooltip";
import { Laptop, Moon, Sun } from "defeat-icons-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

const OPTIONS = [
  { value: "system", label: "Theo hệ thống", icon: Laptop },
  { value: "light", label: "Sáng", icon: Sun },
  { value: "dark", label: "Tối", icon: Moon },
];

const ITEM =
  "size-6 min-w-6 rounded-full px-0 text-fd-muted-foreground transition-colors hover:bg-transparent hover:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring data-[state=on]:bg-fd-accent data-[state=on]:text-fd-foreground";

export function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <ToggleGroup
      type="single"
      aria-label="Chọn giao diện"
      value={mounted ? (theme ?? "system") : ""}
      onValueChange={(v) => v && setTheme(v)}
      className="gap-0 rounded-full border border-fd-border p-0.5"
    >
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <Tooltip key={value}>
          <TooltipTrigger asChild>
            <ToggleGroupItem value={value} aria-label={label} className={ITEM}>
              <Icon className="size-3.5" />
            </ToggleGroupItem>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>{label}</TooltipContent>
        </Tooltip>
      ))}
    </ToggleGroup>
  );
}
