import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** The round icon-only button: pager arrows, the actions menu's trigger. */
export function IconButton({
  className,
  type = "button",
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      type={type}
      {...props}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-full text-muted transition-colors hover:text-foreground disabled:opacity-40",
        className,
      )}
    />
  );
}
