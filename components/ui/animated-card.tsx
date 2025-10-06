"use client";

import React from "react";
import { motion, Variants, Transition, TargetAndTransition, VariantLabels } from "framer-motion";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

interface AnimatedCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  animationVariant?: "hover" | "float" | "glow" | "none";
  className?: string;
}

const AnimatedCard = React.forwardRef<HTMLDivElement, AnimatedCardProps>(
  ({ children, className, animationVariant = "hover", ...props }, ref) => {
    // Define animation variants
    const getAnimationConfig = (variant: string): { 
      variants?: Variants, 
      animate?: VariantLabels | TargetAndTransition,
      whileHover?: VariantLabels | TargetAndTransition,
      whileTap?: VariantLabels | TargetAndTransition,
      transition?: Transition
    } => {
      switch (variant) {
        case "hover":
          return {
            whileHover: { y: -5 },
            whileTap: { y: 0 },
            transition: { duration: 0.2 }
          };
        case "float":
          return {
            variants: {
              floating: {
                y: [0, -5, 0]
              }
            },
            animate: "floating",
            transition: { 
              duration: 4, 
              repeat: Infinity,
              ease: "easeInOut"
            }
          };
        case "glow":
          return {
            whileHover: { 
              boxShadow: "0 0 15px rgba(66, 153, 225, 0.5)"
            },
            transition: { duration: 0.2 }
          };
        default:
          return {};
      }
    };

    const animationConfig = getAnimationConfig(animationVariant);

    // Extract standard HTML props to avoid conflicts with motion props
    const { onClick, onMouseEnter, onMouseLeave, ...htmlProps } = props;
    
    return (
      <div ref={ref} className={cn("", className)} {...htmlProps}>
        <motion.div
          className="h-full w-full"
          variants={animationConfig.variants}
          animate={animationConfig.animate}
          whileHover={animationConfig.whileHover}
          whileTap={animationConfig.whileTap}
          transition={animationConfig.transition}
          onClick={onClick}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
        >
          <Card className="h-full transition-all duration-200">
            {children}
          </Card>
        </motion.div>
      </div>
    );
  }
);

AnimatedCard.displayName = "AnimatedCard";

export default AnimatedCard;
