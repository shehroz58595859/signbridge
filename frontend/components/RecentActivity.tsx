"use client";

import { useEffect, useState } from "react";
import { FaCheckCircle } from "react-icons/fa";

interface HistoryRecord {
  id: number;
  recognized_text: string;
  created_at: string;
}

export default function RecentActivity() {
  const [activities, setActivities] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const token =
          localStorage.getItem("access") ||
          sessionStorage.getItem("access");

        if (!token) return;

        const response = await fetch(
          "http://127.0.0.1:8000/api/history/",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) return;

        const data = await response.json();

        setActivities((data.history || []).slice(0, 4));
      } catch (error) {
        console.error("Failed to load recent activity:", error);
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  const getDate = (date: string) => {
    const days = Math.floor(
      (Date.now() - new Date(date).getTime()) /
        (1000 * 60 * 60 * 24)
    );

    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    return `${days} days ago`;
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 h-full">

      <h2 className="text-2xl font-bold text-[#2F3A2F] mb-6">
        Recent Activity
      </h2>

      {loading ? (

        <p className="text-gray-500">
          Loading...
        </p>

      ) : activities.length === 0 ? (

        <p className="text-gray-500">
          No recent activity.
        </p>

      ) : (

        <div className="space-y-5">

          {activities.map((item) => (

            <div
              key={item.id}
              className="flex justify-between items-center border-b pb-4 last:border-none"
            >

              <div className="flex items-center gap-3">

                <FaCheckCircle className="text-green-600" />

                <div>

                  <h3 className="font-semibold">
                    {item.recognized_text}
                  </h3>

                  <p className="text-gray-500 text-sm">
                    {getDate(item.created_at)}
                  </p>

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}