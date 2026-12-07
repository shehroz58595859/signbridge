"use client";

import { FaBell, FaSearch, FaUserCircle } from "react-icons/fa";

export default function Topbar() {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="bg-white rounded-2xl shadow-lg px-8 py-5 flex flex-col lg:flex-row items-center justify-between gap-6">

      {/* Left */}

      <div>
        <h2 className="text-3xl font-bold text-[#2F3A2F]">
          Dashboard
        </h2>

        <p className="text-gray-500 mt-1">
          {today}
        </p>
      </div>

      {/* Right */}

      <div className="flex items-center gap-6">

        {/* Search */}

        <div className="hidden md:flex items-center bg-[#EEF7E8] px-4 py-3 rounded-xl">

          <FaSearch className="text-gray-500" />

          <input
            placeholder="Search..."
            className="bg-transparent outline-none ml-3"
          />

        </div>

        {/* Notification */}

        <button className="relative">

          <FaBell className="text-2xl text-[#4F7A5A]" />

          <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500"></span>

        </button>

        {/* Profile */}

        <div className="flex items-center gap-3">

          <FaUserCircle className="text-5xl text-[#4F7A5A]" />

          <div>

            <h3 className="font-bold">
              Muhammad Shehroz
            </h3>

            <p className="text-gray-500 text-sm">
              Computer Science Student
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}