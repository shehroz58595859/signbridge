"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaInfoCircle,
  FaCalendarAlt,
  FaEdit,
  FaArrowLeft,
} from "react-icons/fa";

import { getProfile } from "@/lib/api";

interface UserProfile {
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  address?: string;
  bio?: string;
  date_joined?: string;
}

export default function ProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await getProfile();
        setProfile(data);
      } catch (err: any) {
        if (err.message && err.message.includes("not logged in")) {
          router.replace("/login");
        } else {
          setError(err.message || "Unable to connect to the server.");
        }
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#EEF7E8] flex items-center justify-center">
        <div className="flex items-center gap-3 text-[#4F7A5A] font-semibold">
          <span className="h-6 w-6 border-2 border-[#4F7A5A]/30 border-t-[#4F7A5A] rounded-full animate-spin" />
          Loading profile...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#EEF7E8] flex items-center justify-center px-6">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-lg w-full text-center">

          <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3">
            {error}
          </div>

          <button
            onClick={() => router.push("/login")}
            className="mt-6 bg-[#4F7A5A] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#3E6247]"
          >
            Go to Login
          </button>

        </div>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  const fullName =
    `${profile.first_name || ""} ${
      profile.last_name || ""
    }`.trim();

  return (
    <section className="min-h-screen bg-gradient-to-br from-[#EEF7E8] via-[#F8F7EC] to-[#F5F5DC] px-6 py-12">

      <div className="max-w-5xl mx-auto">

        {/* Back to Dashboard */}

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-[#4F7A5A] font-semibold hover:underline mb-8"
        >
          <FaArrowLeft />
          Back to Dashboard
        </Link>

        {/* Main Card */}

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden"
        >

          {/* Header */}

          <div className="bg-[#4F7A5A] px-8 py-10 text-white">

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">

              <div className="flex items-center gap-5">

                {/* Avatar */}

                <div className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center border-4 border-white/40">

                  <FaUser className="text-4xl text-white" />

                </div>

                <div>

                  <h1 className="text-3xl font-bold">
                    {fullName || profile.username}
                  </h1>

                  <p className="text-white/80 mt-1">
                    @{profile.username}
                  </p>

                </div>

              </div>

              {/* Edit Button */}

              <Link
                href="/profile/edit"
                className="inline-flex items-center justify-center gap-2 bg-white text-[#4F7A5A] px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition"
              >
                <FaEdit />
                Edit Profile
              </Link>

            </div>

          </div>

          {/* Profile Information */}

          <div className="p-8">

            <h2 className="text-2xl font-bold text-[#2F3A2F] mb-6">
              Profile Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Username */}

              <div className="bg-[#F8F7EC] rounded-2xl p-5">

                <div className="flex items-center gap-3 text-[#4F7A5A] mb-2">

                  <FaUser />

                  <span className="font-semibold">
                    Username
                  </span>

                </div>

                <p className="text-gray-700">
                  {profile.username || "Not provided"}
                </p>

              </div>

              {/* Email */}

              <div className="bg-[#F8F7EC] rounded-2xl p-5">

                <div className="flex items-center gap-3 text-[#4F7A5A] mb-2">

                  <FaEnvelope />

                  <span className="font-semibold">
                    Email
                  </span>

                </div>

                <p className="text-gray-700 break-all">
                  {profile.email || "Not provided"}
                </p>

              </div>

              {/* Phone */}

              <div className="bg-[#F8F7EC] rounded-2xl p-5">

                <div className="flex items-center gap-3 text-[#4F7A5A] mb-2">

                  <FaPhone />

                  <span className="font-semibold">
                    Phone
                  </span>

                </div>

                <p className="text-gray-700">
                  {profile.phone || "Not provided"}
                </p>

              </div>

              {/* Address */}

              <div className="bg-[#F8F7EC] rounded-2xl p-5">

                <div className="flex items-center gap-3 text-[#4F7A5A] mb-2">

                  <FaMapMarkerAlt />

                  <span className="font-semibold">
                    Address
                  </span>

                </div>

                <p className="text-gray-700">
                  {profile.address || "Not provided"}
                </p>

              </div>

              {/* Date Joined */}

              <div className="bg-[#F8F7EC] rounded-2xl p-5">

                <div className="flex items-center gap-3 text-[#4F7A5A] mb-2">

                  <FaCalendarAlt />

                  <span className="font-semibold">
                    Account Created
                  </span>

                </div>

                <p className="text-gray-700">
                  {profile.date_joined
                    ? new Date(
                        profile.date_joined
                      ).toLocaleDateString()
                    : "Not available"}
                </p>

              </div>

              {/* Bio */}

              <div className="bg-[#F8F7EC] rounded-2xl p-5">

                <div className="flex items-center gap-3 text-[#4F7A5A] mb-2">

                  <FaInfoCircle />

                  <span className="font-semibold">
                    About Me
                  </span>

                </div>

                <p className="text-gray-700">
                  {profile.bio || "No bio added yet."}
                </p>

              </div>

            </div>

          </div>

        </motion.div>

      </div>

    </section>
  );
}