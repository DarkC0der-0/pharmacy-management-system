"use client";

import React from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type AnimationVariant = "tap" | "scale" | "pulse" | "glow";

interface AnimatedButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  animationVariant?: AnimationVariant;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
}

const AnimatedButton = React.forwardRef<HTMLButtonElement, AnimatedButtonProps>(
  ({ children, className, variant, size, animationVariant = "scale", ...props }, ref) => {
    // Define animation variants
    const getAnimationProps = (variant: AnimationVariant) => {
      switch (variant) {
        case "tap":
          return {
            whileTap: { scale: 0.95 }
          };
        case "scale":
          return {
            whileHover: { scale: 1.05 },
            whileTap: { scale: 0.95 }
          };
        case "pulse":
          return {
            whileHover: { scale: [1, 1.05, 1] },
            transition: { repeat: Infinity, duration: 1.5 },
            whileTap: { scale: 0.95 }
          };
        case "glow":
          return {
            whileHover: { boxShadow: "0 0 8px rgba(255,255,255,0.5)" },
            whileTap: { scale: 0.95 }
          };
        default:
          return {};
      }
    };

    const animationProps = getAnimationProps(animationVariant);

    return (
      <motion.div
        {...animationProps}
        style={{ display: 'inline-block' }}
      >
        <Button
          ref={ref}
          variant={variant}
          size={size}
          className={cn("transition-all", className)}
          {...props}
        >
          {children}
        </Button>
      </motion.div>
    );
  }
);

AnimatedButton.displayName = "AnimatedButton";

export default AnimatedButton;
