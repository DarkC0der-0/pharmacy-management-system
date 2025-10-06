"use client";

import React, { forwardRef } from "react";
import { motion, Variants } from "framer-motion";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export interface AnimatedTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  animationVariant?: "float" | "highlight" | "expand" | "none";
  rows?: number;
}

export const AnimatedTextarea = forwardRef<HTMLTextAreaElement, AnimatedTextareaProps>(
  (
    {
      className,
      label,
      name,
      error,
      animationVariant = "float",
      rows = 3,
      required,
      disabled,
      value,
      onChange,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = React.useState(false);

    const handleFocus = (e: React.FocusEvent<HTMLTextAreaElement>) => {
      setIsFocused(true);
      if (props.onFocus) props.onFocus(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
      setIsFocused(false);
      if (props.onBlur) props.onBlur(e);
    };

    // Define custom variants with proper typing
    type CustomVariants = {
      [key: string]: {
        [state: string]: any;
      };
    };

    const containerVariants: Variants = {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.3 } },
    };

    const labelVariants: CustomVariants = {
      float: {
        rest: { y: 0, scale: 1, color: "inherit" },
        focus: { y: -4, scale: 0.85, color: "var(--color-primary)" },
      },
      highlight: {
        rest: { color: "inherit" },
        focus: { color: "var(--color-primary)" },
      },
      expand: {
        rest: { width: "auto" },
        focus: { width: "100%" },
      },
      none: {},
    };

    const textareaVariants: CustomVariants = {
      float: {
        rest: { borderColor: "var(--border)" },
        focus: { borderColor: "var(--color-primary)", borderWidth: "2px" },
        error: { borderColor: "var(--color-destructive)" },
      },
      highlight: {
        rest: { boxShadow: "none" },
        focus: { boxShadow: "0 0 0 2px var(--color-primary-light)" },
        error: { boxShadow: "0 0 0 2px var(--color-destructive-light)" },
      },
      expand: {
        rest: {},
        focus: { transform: "scale(1.01)" },
        error: {},
      },
      none: {},
    };

    const errorVariants: Variants = {
      hidden: { opacity: 0, height: 0 },
      visible: { opacity: 1, height: "auto", transition: { duration: 0.2 } },
    };

    const hasValue = value !== undefined && value !== "";
    const hasError = !!error;

    return (
      <motion.div
        className="space-y-2"
        variants={containerVariants}
        initial="initial"
        animate="animate"
      >
        <motion.div
          animate={hasValue || hasError ? "focus" : "rest"}
          variants={labelVariants[animationVariant] as Variants || {}}
        >
          <Label
            htmlFor={name}
            className={cn(
              "text-sm font-medium transition-colors",
              hasError ? "text-destructive" : ""
            )}
          >
            {label}
            {required && <span className="text-destructive ml-1">*</span>}
          </Label>
        </motion.div>

        <motion.div
          animate={isFocused ? "focus" : hasError ? "error" : "rest"}
          variants={textareaVariants[animationVariant] as Variants || {}}
        >
          <Textarea
            id={name}
            name={name}
            ref={ref}
            value={value}
            onChange={onChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            rows={rows}
            disabled={disabled}
            className={cn(
              "resize-none transition-all duration-200",
              hasError ? "border-destructive" : "",
              isFocused ? "ring-2 ring-primary ring-offset-1" : "",
              disabled ? "opacity-50 cursor-not-allowed" : "",
              className
            )}
            {...props}
          />
        </motion.div>

        {error && (
          <motion.p
            className="text-xs text-destructive"
            variants={errorVariants}
            initial="hidden"
            animate="visible"
          >
            {error}
          </motion.p>
        )}
      </motion.div>
    );
  }
);

AnimatedTextarea.displayName = "AnimatedTextarea";
