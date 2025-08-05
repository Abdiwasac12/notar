"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, FileText, Users } from "lucide-react";
import { useEffect, useState } from "react";

interface RecentActivityProps {
  agreements: any[];
}

export function RecentActivity({ agreements }: RecentActivityProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const getStatusColor = (date: string) => {
    if (!mounted) return "outline"; // Default during SSR

    const agreementDate = new Date(date);
    const now = new Date();
    const diffDays = Math.floor(
      (now.getTime() - agreementDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays <= 1) return "default";
    if (diffDays <= 7) return "secondary";
    return "outline";
  };

  const getStatusText = (date: string) => {
    if (!mounted) return "Loading..."; // Default during SSR

    const agreementDate = new Date(date);
    const now = new Date();
    const diffDays = Math.floor(
      (now.getTime() - agreementDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return `${Math.floor(diffDays / 7)} weeks ago`;
  };

  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Recent Activity
        </CardTitle>
        <CardDescription>
          Latest agreements and document processing
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {agreements.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No recent agreements found</p>
            </div>
          ) : (
            agreements.map((agreement) => (
              <div
                key={agreement.id}
                className="flex items-center space-x-4 p-4 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                    <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-sm font-medium truncate">
                      {agreement.title}
                    </h3>
                    <Badge variant="outline" className="text-xs">
                      {agreement.refNumber}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {agreement.subject}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {agreement.participants.length} participants
                    </span>
                    <span>Officer: {agreement.notaryOfficer?.name}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end space-y-1">
                  <Badge variant={getStatusColor(agreement.createdAt)}>
                    {getStatusText(agreement.createdAt)}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {mounted
                      ? new Date(agreement.date).toLocaleDateString()
                      : "Loading..."}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
