"use client";

import React, { forwardRef } from "react";
import { motion, Variants } from "framer-motion";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { ComponentPropsWithoutRef } from "react";
import { Label } from "@/components/ui/label";

export interface AnimatedSwitchProps extends Omit<ComponentPropsWithoutRef<typeof Switch>, "ref"> {
  label: string;
  description?: string;
  animationVariant?: "bounce" | "pulse" | "slide" | "none";
  className?: string;
  labelClassName?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export const AnimatedSwitch = forwardRef<HTMLButtonElement, AnimatedSwitchProps>(
  (
    {
      label,
      description,
      animationVariant = "bounce",
      className,
      labelClassName,
      checked,
      onCheckedChange,
      disabled,
      ...props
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
    
    const switchVariants: CustomVariants = {
      bounce: {
        checked: { 
          scale: [1, 1.2, 1], 
          transition: { duration: 0.4 } 
        },
        unchecked: { 
          scale: 1 
        },
      },
      pulse: {
        checked: { 
          boxShadow: ["0 0 0 0 rgba(147, 51, 234, 0)", "0 0 0 10px rgba(147, 51, 234, 0.3)", "0 0 0 0 rgba(147, 51, 234, 0)"],
          transition: { duration: 0.8 } 
        },
        unchecked: { 
          boxShadow: "0 0 0 0 rgba(147, 51, 234, 0)" 
        },
      },
      slide: {
        checked: { 
          x: [0, 5, 0], 
          transition: { duration: 0.3 } 
        },
        unchecked: { 
          x: 0 
        },
      },
      none: {},
    };

    const labelVariants: Variants = {
      hover: { 
        x: 3, 
        transition: { duration: 0.2 } 
      },
      initial: { 
        x: 0 
      },
    };

    return (
      <motion.div
        className={cn("flex items-center space-x-2", className)}
        variants={containerVariants}
        initial="initial"
        animate="animate"
      >
        <motion.div
          variants={switchVariants[animationVariant] as Variants}
          animate={checked ? "checked" : "unchecked"}
        >
          <Switch
            ref={ref}
            checked={checked}
            onCheckedChange={onCheckedChange}
            disabled={disabled}
            className={cn(
              "transition-all duration-200",
              disabled ? "opacity-50 cursor-not-allowed" : ""
            )}
            {...props}
          />
        </motion.div>
        
        <motion.div 
          className="grid gap-1.5 leading-none"
          initial="initial"
          whileHover="hover"
        >
          <motion.label
            htmlFor={props.id}
            className={cn(
              "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
              labelClassName
            )}
            variants={labelVariants}
          >
            {label}
          </motion.label>
          
          {description && (
            <motion.p
              className="text-xs text-muted-foreground"
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              {description}
            </motion.p>
          )}
        </motion.div>
      </motion.div>
    );
  }
);

AnimatedSwitch.displayName = "AnimatedSwitch";
