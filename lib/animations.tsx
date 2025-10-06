"use client";

import React, { ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSpring, animated } from "@react-spring/web";
import gsap from "gsap";
import Lottie from "lottie-react";

type AnimationDirection = "left" | "right" | "up" | "down";
type AnimationType = "fade" | "slide" | "scale" | "stagger" | "pulse" | "flip";

// Fade animations
export const fadeVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { duration: 0.5 }
  },
  exit: { 
    opacity: 0,
    transition: { duration: 0.3 }
  }
};

// Slide animations
export const slideVariants = {
  hidden: (direction: AnimationDirection = "right") => ({
    x: direction === "left" ? "-100%" : direction === "right" ? "100%" : 0,
    y: direction === "up" ? "-100%" : direction === "down" ? "100%" : 0,
    opacity: 0,
  }),
  visible: {
    x: 0,
    y: 0,
    opacity: 1,
    transition: {
      type: "spring" as const,
      stiffness: 300,
      damping: 30,
      duration: 0.5
    }
  },
  exit: (direction: AnimationDirection = "left") => ({
    x: direction === "left" ? "-100%" : direction === "right" ? "100%" : 0,
    y: direction === "up" ? "-100%" : direction === "down" ? "100%" : 0,
    opacity: 0,
    transition: { duration: 0.3 }
  })
};

// Scale animations
export const scaleVariants = {
  hidden: { scale: 0, opacity: 0 },
  visible: { 
    scale: 1, 
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 30,
      duration: 0.5
    }
  },
  exit: { 
    scale: 0.8, 
    opacity: 0,
    transition: { duration: 0.3 }
  }
};

// Staggered animations for lists
export const staggerContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  },
  exit: {
    opacity: 0,
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1 as const
    }
  }
};

export const staggerItemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 30
    }
  },
  exit: {
    y: -20,
    opacity: 0,
    transition: { duration: 0.2 }
  }
};

// Pulse animation for notifications or highlights
export const pulseVariants = {
  hidden: { scale: 1 },
  visible: {
    scale: [1, 1.05, 1],
    transition: {
      duration: 0.6,
      repeat: Infinity,
      repeatType: "reverse" as const
    }
  }
};

// Flip card animation
export const flipVariants = {
  hidden: { rotateY: 180, opacity: 0 },
  visible: {
    rotateY: 0,
    opacity: 1,
    transition: {
      duration: 0.8,
      ease: "easeOut" as const
    }
  },
  exit: {
    rotateY: -180,
    opacity: 0,
    transition: {
      duration: 0.5
    }
  }
};

// Reusable animation components
interface AnimationProps {
  children: ReactNode;
  type?: AnimationType;
  direction?: AnimationDirection;
  delay?: number;
  duration?: number;
  className?: string;
  isVisible?: boolean;
  custom?: any;
  as?: keyof JSX.IntrinsicElements | React.ComponentType<any>;
}

export const AnimatedElement: React.FC<AnimationProps> = ({
  children,
  type = "fade",
  direction = "right",
  delay = 0,
  duration = 0.5,
  className = "",
  isVisible = true,
  custom,
  as
}) => {
  let variants: any;
  
  switch (type) {
    case "slide":
      variants = slideVariants;
      custom = direction;
      break;
    case "scale":
      variants = scaleVariants;
      break;
    case "stagger":
      variants = staggerContainerVariants;
      break;
    case "pulse":
      variants = pulseVariants;
      break;
    case "flip":
      variants = flipVariants;
      break;
    case "fade":
    default:
      variants = fadeVariants;
      break;
  }

  const MotionComponent = as ? motion[as as keyof typeof motion] : motion.div;

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <MotionComponent
          className={className}
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={variants}
          custom={custom}
          transition={{ 
            delay, 
            duration,
            type: "spring" as const,
            stiffness: 300,
            damping: 30
          }}
        >
          {children}
        </MotionComponent>
      )}
    </AnimatePresence>
  );
};

export const AnimatedList: React.FC<AnimationProps> = ({
  children,
  delay = 0,
  className = "",
  isVisible = true
}) => {
  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.div
          className={className}
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={staggerContainerVariants}
          transition={{ delay }}
        >
          {React.Children.map(children, (child) => (
            <motion.div variants={staggerItemVariants}>
              {child}
            </motion.div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Number counter animation
interface CounterProps {
  value: number;
  duration?: number;
}

export const AnimatedCounter: React.FC<CounterProps> = ({ value, duration = 1.5 }) => {
  const { number } = useSpring({
    from: { number: 0 },
    number: value,
    delay: 200,
    config: { mass: 1, tension: 20, friction: 10, duration: duration * 1000 }
  });

  return <animated.span>{number.to((n: number) => Math.floor(n))}</animated.span>;
};

// Progress bar animation
interface ProgressBarProps {
  value: number;
  className?: string;
}

export const AnimatedProgressBar: React.FC<ProgressBarProps> = ({ value, className = "" }) => {
  return (
    <div className={`w-full bg-gray-200 rounded-full h-2.5 ${className}`}>
      <motion.div
        className="h-2.5 rounded-full bg-primary"
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 1, ease: "easeOut" }}
      />
    </div>
  );
};

// Page transition wrapper
interface PageTransitionProps {
  children: ReactNode;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ children }) => {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

// GSAP utility for custom animations
export const useGSAPAnimation = () => {
  const animateElement = (element: HTMLElement, animation: Record<string, any>) => {
    if (!element) return;
    
    gsap.to(element, {
      ...animation,
      duration: animation.duration || 0.5,
      ease: animation.ease || "power2.out"
    });
  };

  return { animateElement };
};

// Loading spinner with Lottie
interface SpinnerProps {
  size?: number;
}

export const LoadingSpinner: React.FC<SpinnerProps> = ({ size = 100 }) => {
  return (
    <div style={{ width: size, height: size }}>
      <div className="animate-spin rounded-full h-full w-full border-b-2 border-primary"></div>
    </div>
  );
};

// Shimmer loading effect
interface ShimmerProps {
  width?: string | number;
  height?: string | number;
  className?: string;
}

export const ShimmerEffect: React.FC<ShimmerProps> = ({ 
  width = "100%", 
  height = "20px", 
  className = "" 
}) => {
  return (
    <div 
      className={`bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-shimmer ${className}`}
      style={{ 
        width, 
        height,
        backgroundSize: "200% 100%",
        animation: "shimmer 1.5s infinite"
      }}
    />
  );
};

