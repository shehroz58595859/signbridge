"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaHome,
  FaCamera,
  FaHistory,
  FaUser,
  FaCog,
  FaSignOutAlt,
} from "react-icons/fa";
import { apiFetch } from "@/lib/api";

export default function Sidebar() {
  const router = useRouter();

  async function handleLogout() {
    const refresh =
      localStorage.getItem("refresh") ||
      sessionStorage.getItem("refresh");

    try {
      await apiFetch("/auth/logout/", {
        method: "POST",
        body: JSON.stringify({ refresh }),
      });
    } catch (_) {
      // Network error — still log out locally
    }

    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");
    sessionStorage.removeItem("access");
    sessionStorage.removeItem("refresh");
    sessionStorage.removeItem("user");

    router.push("/login");
  }

  return (
    <aside className="w-72 min-h-screen bg-[#2F3A2F] text-white flex flex-col">

      {/* Logo */}

      <div className="px-8 py-8 border-b border-[#4F7A5A]">

        <h1 className="text-3xl font-extrabold">
          Sign<span className="text-[#9FD39F]">Bridge</span>
        </h1>

        <p className="text-gray-300 mt-2 text-sm">
          AI Sign Language Recognition
        </p>

      </div>

      {/* Navigation */}

      <nav className="flex-1 px-6 py-8">

        <ul className="space-y-4">

          <li>
            <Link
              href="/dashboard"
              className="flex items-center gap-4 px-5 py-4 rounded-xl hover:bg-[#4F7A5A] transition"
            >
              <FaHome />
              Dashboard
            </Link>
          </li>

          <li>
            <Link
              href="/recognition"
              className="flex items-center gap-4 px-5 py-4 rounded-xl hover:bg-[#4F7A5A] transition"
            >
              <FaCamera />
              Recognition
            </Link>
          </li>

          <li>
            <Link
              href="/history"
              className="flex items-center gap-4 px-5 py-4 rounded-xl hover:bg-[#4F7A5A] transition"
            >
              <FaHistory />
              History
            </Link>
          </li>

          <li>
            <Link
              href="/profile"
              className="flex items-center gap-4 px-5 py-4 rounded-xl hover:bg-[#4F7A5A] transition"
            >
              <FaUser />
              Profile
            </Link>
          </li>

          <li>
            <Link
              href="/settings"
              className="flex items-center gap-4 px-5 py-4 rounded-xl hover:bg-[#4F7A5A] transition"
            >
              <FaCog />
              Settings
            </Link>
          </li>

        </ul>

      </nav>

      {/* Logout */}

      <div className="px-6 py-8 border-t border-[#4F7A5A]">

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-3 bg-[#4F7A5A] hover:bg-red-600 py-4 rounded-xl transition font-semibold"
        >
          <FaSignOutAlt />
          Logout
        </button>

      </div>

    </aside>
  );
}