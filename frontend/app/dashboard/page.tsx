"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import StatCard from "@/components/StatCard";
import DashboardChart from "@/components/DashboardChart";
import RecentActivity from "@/components/RecentActivity";
import QuickActions from "@/components/QuickActions";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function Dashboard() {
  const [totalRecognitions, setTotalRecognitions] = useState("0");
  const [sessions, setSessions] = useState("0");
  const [aiStatus, setAiStatus] = useState("Checking...");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const token =
          localStorage.getItem("access") ||
          sessionStorage.getItem("access");

        if (!token) return;

        const response = await apiFetch("/history/");

        if (!response.ok) {
          setAiStatus("Offline");
          return;
        }

        const data = await response.json();
        const history = data.history || [];

        setTotalRecognitions(history.length);
        setSessions(history.length);
        setAiStatus("Active");

      } catch {
        setAiStatus("Offline");
      }
    };


    loadDashboard();
  }, []);

  return (
    <ProtectedRoute>

      <div className="flex bg-[#EEF7E8] min-h-screen">

        <Sidebar />

        <main className="flex-1 p-8">

          <Topbar />

          {/* Welcome */}
          <div className="mt-10">

            <h1 className="text-4xl font-bold text-[#2F3A2F]">
              Welcome Back 👋
            </h1>

            <p className="text-gray-600 mt-2">
              Here's an overview of your SignBridge activity.
            </p>

          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">

            <StatCard
              title="Total Recognitions"
              value={totalRecognitions}
              color="#4F7A5A"
            />

            <StatCard
              title="Sessions"
              value={sessions}
              color="#F59E0B"
            />

            <StatCard
              title="AI Status"
              value={aiStatus}
              color="#10B981"
            />

          </div>

          {/* Analytics */}
          <div className="mt-12">
            <DashboardChart />
          </div>

          {/* Recent Activity + Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">

            <RecentActivity />

            <QuickActions />

          </div>

        </main>

      </div>

    </ProtectedRoute>
  );
}