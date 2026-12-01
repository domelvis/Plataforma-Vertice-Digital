import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-linear-to-r from-azure to-[#5b3df5] text-white shadow-[0_8px_30px_-8px_rgb(37_99_235/0.8)] hover:brightness-110 hover:-translate-y-px",
        cyan: "bg-cyan text-ink font-semibold hover:bg-cyan-300 shadow-[0_8px_30px_-10px_rgb(34_211_238/0.9)]",
        outline: "border border-white/15 bg-white/5 text-white hover:bg-white/10 hover:border-cyan/40",
        ghost: "text-white/70 hover:text-white hover:bg-white/5",
        danger: "bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25",
      },
      size: { sm: "h-9 px-4", md: "h-11 px-6", lg: "h-12 px-8 text-base", icon: "size-9" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
  },
);
Button.displayName = "Button";

export { buttonVariants };
