"use client";

import { motion } from "framer-motion";

interface StatCardProps {
  title: string;
  value: string;
  color: string;
}

export default function StatCard({
  title,
  value,
  color,
}: StatCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="bg-white rounded-2xl shadow-lg p-6"
    >
      <h3 className="text-gray-500 text-lg">
        {title}
      </h3>

      <h1
        className="text-4xl font-bold mt-4"
        style={{ color }}
      >
        {value}
      </h1>
    </motion.div>
  );
}