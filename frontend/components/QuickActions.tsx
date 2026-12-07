"use client";

import Link from "next/link";
import {
  FaCamera,
  FaHistory,
  FaUser,
  FaCog,
} from "react-icons/fa";

export default function QuickActions() {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 h-full">

      <h2 className="text-2xl font-bold text-[#2F3A2F] mb-6">
        Quick Actions
      </h2>

      <div className="grid grid-cols-2 gap-5">

        <Link
          href="/recognition"
          className="bg-[#EEF7E8] rounded-xl p-6 text-center hover:bg-[#DDEFD6] transition"
        >
          <FaCamera className="mx-auto text-4xl text-[#4F7A5A]" />

          <p className="mt-3 font-semibold">
            Recognition
          </p>
        </Link>

        <Link
          href="/history"
          className="bg-[#EEF7E8] rounded-xl p-6 text-center hover:bg-[#DDEFD6] transition"
        >
          <FaHistory className="mx-auto text-4xl text-[#4F7A5A]" />

          <p className="mt-3 font-semibold">
            History
          </p>
        </Link>

        <Link
          href="/profile"
          className="bg-[#EEF7E8] rounded-xl p-6 text-center hover:bg-[#DDEFD6] transition"
        >
          <FaUser className="mx-auto text-4xl text-[#4F7A5A]" />

          <p className="mt-3 font-semibold">
            Profile
          </p>
        </Link>

        <Link
          href="/settings"
          className="bg-[#EEF7E8] rounded-xl p-6 text-center hover:bg-[#DDEFD6] transition"
        >
          <FaCog className="mx-auto text-4xl text-[#4F7A5A]" />

          <p className="mt-3 font-semibold">
            Settings
          </p>
        </Link>

      </div>

    </div>
  );
}