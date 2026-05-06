import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "ghost" | "primary" | "secondary";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

export function Button({ className, variant = "primary", ...props }: ButtonProps) {
  const classes = ["realmory-button", `realmory-button--${variant}`, className]
    .filter(Boolean)
    .join(" ");

  return <button className={classes} {...props} />;
}
