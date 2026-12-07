"use client";

import { useEffect, useState } from "react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

interface HistoryRecord {
  id: number;
  recognized_text: string;
  created_at: string;
}

interface ChartData {
  day: string;
  recognitions: number;
}

export default function DashboardChart() {
  const [data, setData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);

  //--------------------------------------------------
  // Load recognition history
  //--------------------------------------------------

  const loadHistory = async () => {
    try {
      const token =
        localStorage.getItem("access") ||
        sessionStorage.getItem("access");

      if (!token) {
        console.error("No access token found.");
        setLoading(false);
        return;
      }

      const response = await fetch(
        "http://127.0.0.1:8000/api/history/",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        console.error("Failed to load history:", result);
        setLoading(false);
        return;
      }

      const history: HistoryRecord[] = result.history || [];

      //--------------------------------------------------
      // Create last 7 days
      //--------------------------------------------------

      const today = new Date();

      const lastSevenDays: ChartData[] = [];

      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);

        date.setDate(today.getDate() - i);

        const dayName = date.toLocaleDateString("en-US", {
          weekday: "short",
        });

        const year = date.getFullYear();
        const month = date.getMonth();
        const day = date.getDate();

        //--------------------------------------------------
        // Count recognitions for this date
        //--------------------------------------------------

        const count = history.filter((record) => {
          const recordDate = new Date(record.created_at);

          return (
            recordDate.getFullYear() === year &&
            recordDate.getMonth() === month &&
            recordDate.getDate() === day
          );
        }).length;

        lastSevenDays.push({
          day: dayName,
          recognitions: count,
        });
      }

      setData(lastSevenDays);

    } catch (error) {
      console.error(
        "Error loading recognition history:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  //--------------------------------------------------
  // Load when dashboard opens
  //--------------------------------------------------

  useEffect(() => {
    loadHistory();
  }, []);

  //--------------------------------------------------
  // Loading
  //--------------------------------------------------

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 h-[400px] flex items-center justify-center">
        <p className="text-gray-500">
          Loading recognition analytics...
        </p>
      </div>
    );
  }

  //--------------------------------------------------
  // UI
  //--------------------------------------------------

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 h-[400px]">

      <h2 className="text-2xl font-bold text-[#2F3A2F] mb-6">
        Weekly Recognition Analytics
      </h2>

      {data.length === 0 ? (

        <div className="h-[85%] flex items-center justify-center">
          <p className="text-gray-500">
            No recognition data available.
          </p>
        </div>

      ) : (

        <ResponsiveContainer width="100%" height="85%">

          <LineChart data={data}>

            <CartesianGrid
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="day"
            />

            <YAxis
              allowDecimals={false}
            />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="recognitions"
              stroke="#4F7A5A"
              strokeWidth={4}
              dot={{ r: 5 }}
              activeDot={{ r: 7 }}
            />

          </LineChart>

        </ResponsiveContainer>

      )}

    </div>
  );
}