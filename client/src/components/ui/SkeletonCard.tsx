import React from 'react';
import { motion } from 'framer-motion';

interface SkeletonCardProps {
  className?: string;
}

export default function SkeletonCard({ className = '' }: SkeletonCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`card p-6 overflow-hidden relative ${className}`}
    >
      <div className="skeleton h-48 w-full rounded-xl mb-6" />
      <div className="space-y-4">
        <div className="skeleton h-6 w-3/4 rounded-md" />
        <div className="skeleton h-4 w-full rounded-md" />
        <div className="skeleton h-4 w-5/6 rounded-md" />
      </div>
      <div className="mt-8 flex justify-between items-center">
        <div className="skeleton h-10 w-28 rounded-lg" />
        <div className="skeleton h-8 w-20 rounded-full" />
      </div>
    </motion.div>
  );
}
