"use client";

import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import {
  TrendingUp,
  TrendingDown,
  Activity,
  Users,
  FileText,
  Shield,
} from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  change?: number;
  icon: React.ReactNode;
  bgColor: string;
}

const StatCard = ({ title, value, change, icon, bgColor }: StatCardProps) => {
  return (
    <Card
      className={`group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br ${bgColor} text-white`}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/80 text-sm font-medium">{title}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
            {change && (
              <div className="flex items-center gap-1 mt-2">
                {change >= 0 ? (
                  <TrendingUp size={14} className="text-green-300" />
                ) : (
                  <TrendingDown size={14} className="text-red-300" />
                )}
                <span
                  className={`text-xs ${
                    change >= 0 ? "text-green-300" : "text-red-300"
                  }`}
                >
                  {change >= 0 ? "+" : ""}
                  {change}% from last month
                </span>
              </div>
            )}
          </div>
          <div className="p-3 bg-white/20 rounded-xl group-hover:scale-110 transition-transform duration-300">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

interface ClientStatsProps {
  totalAgreements: number;
  totalParticipants: number;
  recentAgreementsCount: number;
}

const ClientStats = ({
  totalAgreements,
  totalParticipants,
  recentAgreementsCount,
}: ClientStatsProps) => {
  const stats = [
    {
      title: "Total Agreements",
      value: totalAgreements.toString(),
      change: 12,
      icon: <FileText size={24} />,
      bgColor: "from-blue-500 to-blue-600",
    },
    {
      title: "Participants",
      value: totalParticipants.toString(),
      change: 8,
      icon: <Users size={24} />,
      bgColor: "from-emerald-500 to-teal-600",
    },
    {
      title: "Recent Activity",
      value: recentAgreementsCount.toString(),
      change: -3,
      icon: <Activity size={24} />,
      bgColor: "from-purple-500 to-pink-600",
    },
    {
      title: "Success Rate",
      value: "98%",
      change: 5,
      icon: <Shield size={24} />,
      bgColor: "from-orange-500 to-red-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
        >
          <StatCard
            title={stat.title}
            value={stat.value}
            change={stat.change}
            icon={stat.icon}
            bgColor={stat.bgColor}
          />
        </motion.div>
      ))}
    </div>
  );
};

export default ClientStats;
