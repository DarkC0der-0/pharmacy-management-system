"use client";

import React, { forwardRef } from "react";
import { motion, Variants } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export interface AnimatedSelectOption {
  value: string;
  label: string;
}

export interface AnimatedSelectProps {
  label: string;
  name: string;
  options: AnimatedSelectOption[];
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  error?: string;
  animationVariant?: "float" | "highlight" | "expand" | "none";
  required?: boolean;
  disabled?: boolean;
  groupLabel?: string;
}

export const AnimatedSelect = forwardRef<HTMLDivElement, AnimatedSelectProps>(
  (
    {
      label,
      name,
      options,
      value,
      onValueChange,
      placeholder = "Select an option",
      className,
      error,
      animationVariant = "float",
      required = false,
      disabled = false,
      groupLabel,
    },
    ref
  ) => {
    // Animation variants
    const containerVariants: Variants = {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.3 } },
    };

    // Define custom variants with proper typing
    type CustomVariants = {
      [key: string]: {
        [state: string]: any;
      };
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

    const triggerVariants: CustomVariants = {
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

    const contentVariants: Variants = {
      hidden: { opacity: 0, y: -10 },
      visible: { opacity: 1, y: 0, transition: { duration: 0.2 } },
    };

    const itemVariants: Variants = {
      hidden: { opacity: 0, x: -10 },
      visible: (custom) => ({
        opacity: 1,
        x: 0,
        transition: { delay: custom * 0.05, duration: 0.2 },
      }),
    };

    const errorVariants: Variants = {
      hidden: { opacity: 0, height: 0 },
      visible: { opacity: 1, height: "auto", transition: { duration: 0.2 } },
    };

    const hasValue = value !== "";
    const hasError = !!error;

    return (
      <motion.div
        ref={ref}
        className={cn("space-y-2", className)}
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

        <Select
          value={value}
          onValueChange={onValueChange}
          disabled={disabled}
        >
          <motion.div
            animate={hasValue ? "focus" : hasError ? "error" : "rest"}
            variants={triggerVariants[animationVariant] as Variants || {}}
          >
            <SelectTrigger
              id={name}
              className={cn(
                "w-full transition-all duration-200",
                hasError ? "border-destructive" : "",
                disabled ? "opacity-50 cursor-not-allowed" : ""
              )}
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
          </motion.div>

          <SelectContent
            className="min-w-[200px]"
            position="popper"
            sideOffset={5}
          >
            {groupLabel ? (
              <SelectGroup>
                <SelectLabel>{groupLabel}</SelectLabel>
                {options.map((option, index) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            ) : (
              options.map((option, index) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>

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

AnimatedSelect.displayName = "AnimatedSelect";
