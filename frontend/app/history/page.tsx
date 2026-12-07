"use client";

import { useEffect, useState } from "react";

import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { getHistory } from "@/lib/api";

interface HistoryRecord {
  id: number;
  recognized_text: string;
  created_at: string;
}

export default function HistoryPage() {

  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = async () => {

    setLoading(true);
    setError("");

    try {

      const data = await getHistory();

      setHistory(data.history || []);

    } catch (err: any) {

      console.error("History error:", err);

      setError(
        err.message || "Could not connect to the Django server."
      );

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const formatDate = (dateString: string) => {

    const date = new Date(dateString);

    return date.toLocaleString();
  };

  return (
    <ProtectedRoute>

      <div className="flex bg-[#EEF7E8] min-h-screen">

        {/* Sidebar */}

        <Sidebar />

        {/* Main Content */}

        <main className="flex-1 p-6 overflow-y-auto">

          {/* Topbar */}

          <Topbar />

          {/* Header */}

          <div className="mt-8">

            <h1 className="text-4xl font-bold text-[#2F3A2F]">
              Recognition History
            </h1>

            <p className="text-gray-600 mt-2">
              View your previous SignBridge recognition sessions.
            </p>

          </div>

          {/* Loading */}

          {loading && (

            <div className="mt-10 bg-white rounded-2xl shadow-lg p-8 text-center">

              <div className="mx-auto h-8 w-8 border-4 border-gray-200 border-t-[#4F7A5A] rounded-full animate-spin"></div>

              <p className="text-gray-500 mt-4">
                Loading your history...
              </p>

            </div>

          )}

          {/* Error */}

          {!loading && error && (

            <div className="mt-10 bg-red-50 border border-red-200 rounded-2xl p-6">

              <p className="text-red-600 font-medium">
                {error}
              </p>

              <button
                onClick={fetchHistory}
                className="mt-4 bg-[#4F7A5A] text-white px-5 py-2 rounded-lg hover:bg-[#3E6247] transition"
              >
                Try Again
              </button>

            </div>

          )}

          {/* Empty History */}

          {!loading && !error && history.length === 0 && (

            <div className="mt-10 bg-white rounded-2xl shadow-lg p-12 text-center">

              <div className="text-5xl">
                📜
              </div>

              <h2 className="text-2xl font-bold text-[#2F3A2F] mt-4">
                No Recognition History
              </h2>

              <p className="text-gray-500 mt-2">
                Your recognized sentences will appear here.
              </p>

            </div>

          )}

          {/* History Records */}

          {!loading && !error && history.length > 0 && (

            <div className="mt-10 space-y-4">

              {history.map((record) => (

                <div
                  key={record.id}
                  className="bg-white rounded-2xl shadow-lg p-6"
                >

                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

                    {/* Recognized Text */}

                    <div>

                      <p className="text-sm text-gray-500">
                        Recognized Sentence
                      </p>

                      <p className="text-xl font-semibold text-[#2F3A2F] mt-1">
                        {record.recognized_text}
                      </p>

                    </div>

                    {/* Date */}

                    <div className="text-sm text-gray-500">

                      🕐 {formatDate(record.created_at)}

                    </div>

                  </div>

                </div>

              ))}

            </div>

          )}

        </main>

      </div>

    </ProtectedRoute>
  );
}