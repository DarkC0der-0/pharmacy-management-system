"use client";

import React, { useState } from "react";
import { motion, Variants } from "framer-motion";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AnimatedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  animationVariant?: "float" | "highlight" | "expand" | "none";
  className?: string;
  labelClassName?: string;
  containerClassName?: string;
  error?: string;
}

const AnimatedInput = React.forwardRef<HTMLInputElement, AnimatedInputProps>(
  (
    {
      label,
      animationVariant = "float",
      className,
      labelClassName,
      containerClassName,
      error,
      id,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const [hasValue, setHasValue] = useState(!!props.value || !!props.defaultValue);
    
    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      props.onFocus?.(e);
    };
    
    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      props.onBlur?.(e);
    };
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setHasValue(!!e.target.value);
      props.onChange?.(e);
    };

    // Animation variants
    const getInputAnimation = (): Variants => {
      switch (animationVariant) {
        case "float":
          return {
            initial: { boxShadow: "0 0 0 rgba(0, 0, 0, 0)" },
            focus: { 
              boxShadow: "0 4px 10px rgba(0, 0, 0, 0.05)",
              transition: { duration: 0.2 }
            }
          };
        case "highlight":
          return {
            initial: { borderColor: "hsl(var(--input))" },
            focus: { 
              borderColor: "hsl(var(--primary))",
              transition: { duration: 0.2 }
            }
          };
        case "expand":
          return {
            initial: { scale: 1 },
            focus: { 
              scale: 1.01,
              transition: { duration: 0.2 }
            }
          };
        default:
          return {
            initial: {},
            focus: {}
          };
      }
    };

    const getLabelAnimation = (): Variants => {
      if (animationVariant === "float" && label) {
        return {
          initial: { 
            y: 0,
            fontSize: "14px",
            color: "hsl(var(--muted-foreground))"
          },
          focus: { 
            y: -24,
            fontSize: "12px",
            color: "hsl(var(--primary))",
            transition: { duration: 0.2 }
          },
          filled: { 
            y: -24,
            fontSize: "12px",
            color: "hsl(var(--muted-foreground))",
            transition: { duration: 0.2 }
          }
        };
      }
      return {
        initial: {},
        focus: {},
        filled: {}
      };
    };

    const inputAnimation = getInputAnimation();
    const labelAnimation = getLabelAnimation();

    const inputId = id || `input-${label?.toLowerCase().replace(/\s+/g, '-')}`;

    return (
      <div className={cn("relative space-y-1", containerClassName)}>
        {label && animationVariant !== "float" && (
          <Label 
            htmlFor={inputId}
            className={cn("text-sm font-medium", labelClassName)}
          >
            {label}
          </Label>
        )}
        
        <motion.div
          initial="initial"
          animate={isFocused ? "focus" : hasValue ? "filled" : "initial"}
          variants={inputAnimation}
          className="relative"
        >
          {label && animationVariant === "float" && (
            <motion.label
              htmlFor={inputId}
              variants={labelAnimation}
              className={cn(
                "absolute left-3 pointer-events-none",
                isFocused || hasValue ? "sr-only" : "top-2",
                labelClassName
              )}
            >
              {label}
            </motion.label>
          )}
          
          <Input
            id={inputId}
            ref={ref}
            className={cn(
              "transition-all duration-200",
              error && "border-red-500 focus-visible:ring-red-500",
              className
            )}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={handleChange}
            {...props}
          />
        </motion.div>
        
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs text-red-500 mt-1"
          >
            {error}
          </motion.p>
        )}
      </div>
    );
  }
);

AnimatedInput.displayName = "AnimatedInput";

export { AnimatedInput };
