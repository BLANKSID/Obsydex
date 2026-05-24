import Link from "next/link";
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

type CommonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
};

type ButtonProps = CommonProps & ComponentPropsWithoutRef<"button"> & { href?: undefined };
type LinkProps = CommonProps & { href: string } & Omit<
  ComponentPropsWithoutRef<"a">,
  "href" | "children" | "className"
>;

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-fg text-bg hover:bg-[#fff8ec] focus-visible:ring-fg/40 border border-fg/0",
  secondary:
    "bg-transparent text-fg border border-border-strong hover:border-fg/40 hover:bg-surface/60 focus-visible:ring-fg/30",
  ghost:
    "bg-transparent text-fg-muted hover:text-fg hover:bg-surface/60 border border-transparent",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-[12.5px] tracking-wide",
  md: "h-11 px-5 text-[13px] tracking-wide",
  lg: "h-12 px-6 text-[13.5px] tracking-wide",
};

const baseClasses =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium uppercase " +
  "transition-all duration-200 ease-out outline-none focus-visible:ring-2 " +
  "disabled:opacity-50 disabled:cursor-not-allowed select-none";

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", icon, className, children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn(baseClasses, variantClasses[variant], sizeClasses[size], className)}
      {...rest}
    >
      <span>{children}</span>
      {icon ? <span className="opacity-90">{icon}</span> : null}
    </button>
  );
});

export function ButtonLink({
  variant = "primary",
  size = "md",
  icon,
  className,
  children,
  href,
  ...rest
}: LinkProps) {
  const isExternal = href.startsWith("http") || href.startsWith("mailto:");
  const classes = cn(baseClasses, variantClasses[variant], sizeClasses[size], className);

  if (isExternal) {
    return (
      <a href={href} className={classes} target="_blank" rel="noreferrer" {...rest}>
        <span>{children}</span>
        {icon ? <span className="opacity-90">{icon}</span> : null}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} {...rest}>
      <span>{children}</span>
      {icon ? <span className="opacity-90">{icon}</span> : null}
    </Link>
  );
}
