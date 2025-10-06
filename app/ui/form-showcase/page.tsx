"use client";

import React from "react";
import { AnimatedFormShowcase } from "@/components/ui/animated-form-showcase";
import { motion } from "framer-motion";

export default function FormShowcasePage() {
  return (
    <div className="container mx-auto py-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8 text-center"
      >
        <h1 className="text-3xl font-bold mb-2">Animated Form Components</h1>
        <p className="text-muted-foreground">
          A showcase of reusable animated form components with various animation styles
        </p>
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <AnimatedFormShowcase />
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
        className="mt-8 text-center text-sm text-muted-foreground"
      >
        <p>
          These components use Framer Motion for animations and can be customized with different animation variants.
        </p>
      </motion.div>
    </div>
  );
}
