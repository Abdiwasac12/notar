"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

interface ChartData {
  label: string;
  value: number;
  color?: string;
  percentage?: number;
}

interface ModernChartProps {
  data: ChartData[];
  title?: string;
  subtitle?: string;
  type?: "bar" | "progress" | "donut" | "line";
  maxValue?: number;
  height?: number;
  className?: string;
}

const ModernChart = ({
  data,
  title,
  subtitle,
  type = "bar",
  maxValue,
  height = 200,
  className = "",
}: ModernChartProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null);
  const max = maxValue || Math.max(...data.map((d) => d.value), 1);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (chartRef.current) observer.observe(chartRef.current);
    return () => observer.disconnect();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.5 },
    },
  };

  if (type === "donut") {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    let currentAngle = 0;

    // Calculate dynamic size based on height prop
    const chartSize = Math.min(height * 0.8, 200); // Max 200px, responsive to height
    const radius = 45; // Increased radius for better visibility
    const strokeWidth = 8; // Thicker stroke for more professional look
    const innerRadius = radius - strokeWidth;

    return (
      <motion.div
        ref={chartRef}
        className={`space-y-8 ${className}`}
        variants={containerVariants}
        initial="hidden"
        animate={isVisible ? "visible" : "hidden"}
      >
        {(title || subtitle) && (
          <motion.div className="text-center" variants={itemVariants}>
            {title && (
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                {subtitle}
              </p>
            )}
          </motion.div>
        )}

        <motion.div
          className="flex items-center justify-center"
          variants={itemVariants}
        >
          <div
            className="relative"
            style={{ width: `${chartSize}px`, height: `${chartSize}px` }}
          >
            {/* Background circle for depth */}
            <div
              className="absolute inset-0 rounded-full bg-gray-100 dark:bg-gray-800 shadow-inner"
              style={{
                width: `${chartSize}px`,
                height: `${chartSize}px`,
                boxShadow: "inset 0 2px 4px rgba(0,0,0,0.1)",
              }}
            />

            <svg
              className="w-full h-full transform -rotate-90 relative z-10"
              viewBox="0 0 100 100"
            >
              {/* Drop shadow filter */}
              <defs>
                <filter
                  id="shadow"
                  x="-50%"
                  y="-50%"
                  width="200%"
                  height="200%"
                >
                  <feDropShadow
                    dx="0"
                    dy="2"
                    stdDeviation="2"
                    floodColor="rgba(0,0,0,0.1)"
                  />
                </filter>
              </defs>

              {data.map((item, index) => {
                const percentage = (item.value / total) * 100;
                const angle = (percentage / 100) * 360;
                const startAngle = currentAngle;
                currentAngle += angle;

                const x1 = 50 + radius * Math.cos((startAngle * Math.PI) / 180);
                const y1 = 50 + radius * Math.sin((startAngle * Math.PI) / 180);
                const x2 =
                  50 + radius * Math.cos((currentAngle * Math.PI) / 180);
                const y2 =
                  50 + radius * Math.sin((currentAngle * Math.PI) / 180);

                const largeArcFlag = angle > 180 ? 1 : 0;

                return (
                  <motion.path
                    key={index}
                    d={`M 50 50 L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`}
                    fill={item.color || `hsl(${index * 60}, 70%, 60%)`}
                    className="transition-all duration-700 hover:opacity-90 cursor-pointer"
                    style={{ filter: "url(#shadow)" }}
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={
                      isVisible
                        ? { pathLength: 1, opacity: 1 }
                        : { pathLength: 0, opacity: 0 }
                    }
                    transition={{
                      duration: 1.2,
                      delay: index * 0.15,
                      ease: "easeOut",
                    }}
                    whileHover={{
                      scale: 1.05,
                      filter: "brightness(1.1)",
                    }}
                  />
                );
              })}
            </svg>

            {/* Center content with enhanced styling */}
            <motion.div
              className="absolute inset-0 flex items-center justify-center z-20"
              initial={{ scale: 0, opacity: 0 }}
              animate={
                isVisible ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }
              }
              transition={{ duration: 0.8, delay: 0.8, ease: "easeOut" }}
            >
              <div className="text-center bg-white dark:bg-gray-900 rounded-full p-4 shadow-lg border border-gray-200 dark:border-gray-700">
                <div className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                  {total.toLocaleString()}
                </div>
                <div className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Enhanced legend with better styling */}
        <motion.div className="space-y-4" variants={itemVariants}>
          {data.map((item, index) => (
            <motion.div
              key={index}
              className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all duration-300"
              whileHover={{
                scale: 1.02,
                y: -2,
                boxShadow: "0 8px 25px rgba(0,0,0,0.1)",
              }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center gap-4">
                <div
                  className="w-4 h-4 rounded-full shadow-sm border-2 border-white dark:border-gray-700"
                  style={{
                    backgroundColor:
                      item.color || `hsl(${index * 60}, 70%, 60%)`,
                    boxShadow: `0 0 0 2px ${
                      item.color || `hsl(${index * 60}, 70%, 60%)`
                    }20`,
                  }}
                />
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {item.label}
                </span>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-gray-900 dark:text-gray-100">
                  {item.value.toLocaleString()}
                </div>
                <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {((item.value / total) * 100).toFixed(1)}%
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    );
  }

  if (type === "line") {
    const chartHeight = height - 60; // Account for padding and labels
    const padding = 20;
    const chartWidth = 100 - padding * 2;
    const chartAreaHeight = chartHeight - padding * 2;

    const points = data.map((item, index) => {
      const x = padding + (index / (data.length - 1)) * chartWidth;
      const y =
        padding + chartAreaHeight - (item.value / max) * chartAreaHeight;
      return { x, y, ...item };
    });

    const pathData = points
      .map((point, index) =>
        index === 0 ? `M ${point.x} ${point.y}` : `L ${point.x} ${point.y}`
      )
      .join(" ");

    return (
      <motion.div
        ref={chartRef}
        className={`space-y-4 ${className}`}
        variants={containerVariants}
        initial="hidden"
        animate={isVisible ? "visible" : "hidden"}
      >
        {(title || subtitle) && (
          <motion.div variants={itemVariants}>
            {title && (
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {subtitle}
              </p>
            )}
          </motion.div>
        )}

        <motion.div
          className="relative"
          style={{ height: `${height}px` }}
          variants={itemVariants}
        >
          <svg
            className="w-full h-full"
            viewBox={`0 0 100 ${chartHeight}`}
            preserveAspectRatio="none"
          >
            {/* Grid lines */}
            {Array.from({ length: 5 }, (_, i) => {
              const y = padding + (i / 4) * chartAreaHeight;
              return (
                <line
                  key={i}
                  x1={padding}
                  y1={y}
                  x2={100 - padding}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity="0.1"
                  strokeWidth="0.5"
                />
              );
            })}

            {/* Line chart */}
            <motion.path
              d={pathData}
              fill="none"
              stroke="url(#lineGradient)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={isVisible ? { pathLength: 1 } : { pathLength: 0 }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
            />

            {/* Gradient definition */}
            <defs>
              <linearGradient
                id="lineGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>

            {/* Data points */}
            {points.map((point, index) => (
              <motion.circle
                key={index}
                cx={point.x}
                cy={point.y}
                r="3"
                fill="white"
                stroke="url(#lineGradient)"
                strokeWidth="2"
                initial={{ scale: 0 }}
                animate={isVisible ? { scale: 1 } : { scale: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="cursor-pointer hover:r-4 transition-all"
              />
            ))}
          </svg>

          {/* X-axis labels */}
          <div className="flex justify-between mt-2 px-5">
            {data.map((item, index) => (
              <span
                key={index}
                className="text-xs text-gray-600 dark:text-gray-400 text-center"
                style={{ flex: 1 }}
              >
                {item.label}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Legend */}
        <motion.div className="flex flex-wrap gap-4" variants={itemVariants}>
          {data.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{
                  backgroundColor: item.color || `hsl(${index * 60}, 70%, 60%)`,
                }}
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">
                {item.label}: {item.value}
              </span>
            </div>
          ))}
        </motion.div>
      </motion.div>
    );
  }

  // Handle default chart types (bar/progress) - all chart types are now properly implemented
  // No hydration-related fixes needed below since `useEffect`, `motion`, and state are all client-safe

  return (
    <motion.div
      ref={chartRef}
      className={`space-y-4 ${className}`}
      variants={containerVariants}
      initial="hidden"
      animate={isVisible ? "visible" : "hidden"}
    >
      {(title || subtitle) && (
        <motion.div variants={itemVariants}>
          {title && (
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {subtitle}
            </p>
          )}
        </motion.div>
      )}

      <motion.div className="space-y-4" variants={itemVariants}>
        {data.map((item, index) => (
          <motion.div
            key={index}
            className="group"
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors">
                {item.label}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {item.value}
                </span>
                {item.percentage && (
                  <span className="text-xs text-gray-500">
                    ({item.percentage}%)
                  </span>
                )}
              </div>
            </div>

            <div className="relative">
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                <motion.div
                  className={`h-3 rounded-full ${
                    item.color || "bg-gradient-to-r from-blue-500 to-purple-500"
                  }`}
                  initial={{ width: 0 }}
                  animate={
                    isVisible
                      ? { width: `${(item.value / max) * 100}%` }
                      : { width: 0 }
                  }
                  transition={{ duration: 0.8, delay: index * 0.1 }}
                />
              </div>

              <motion.div
                className={`absolute inset-0 rounded-full opacity-0 group-hover:opacity-30 transition-opacity duration-300 ${
                  item.color || "bg-gradient-to-r from-blue-500 to-purple-500"
                }`}
                style={{
                  width: `${(item.value / max) * 100}%`,
                  filter: "blur(8px)",
                }}
                whileHover={{ opacity: 0.3 }}
              />
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};

export default ModernChart;
