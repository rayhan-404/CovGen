"use client";

import { cloneElement, forwardRef, isValidElement } from "react";
import { cn } from "@/lib/utils";

export const Button = forwardRef(function Button(
  { className, asChild = false, type = "button", children, ...props },
  ref,
) {
  const classes = cn(
    "inline-flex items-center justify-center rounded-md text-sm font-semibold transition",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
    "disabled:pointer-events-none disabled:opacity-50",
    className,
  );

  if (asChild && isValidElement(children)) {
    return cloneElement(children, {
      ...props,
      className: cn(classes, children.props.className),
      ref,
    });
  }

  return (
    <button ref={ref} type={type} className={classes} {...props}>
      {children}
    </button>
  );
});
