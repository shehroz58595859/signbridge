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
  FaArrowLeft,
  FaSave,
} from "react-icons/fa";

import { getProfile, updateProfile } from "@/lib/api";

export default function EditProfilePage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [bio, setBio] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load existing profile
  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await getProfile();
        setUsername(data.username || "");
        setEmail(data.email || "");
        setPhone(data.phone || "");
        setAddress(data.address || "");
        setBio(data.bio || "");
      } catch (err: any) {
        if (err.message && err.message.includes("not logged in")) {
          router.replace("/login");
        } else {
          setError(err.message || "Unable to load your profile.");
        }
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [router]);

  // Save profile
  async function handleSave(e: React.FormEvent) {
    e.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const data = await updateProfile({
        username,
        email,
        phone,
        address,
        bio,
      });

      setSuccess("Profile updated successfully.");

      // Update stored user information if backend returns it
      const updatedUser = {
        username: data.username || username,
        email: data.email || email,
        phone: data.phone || phone,
        address: data.address || address,
        bio: data.bio || bio,
      };

      const storage = localStorage.getItem("access")
        ? localStorage
        : sessionStorage;

      storage.setItem("user", JSON.stringify(updatedUser));

      // Go back to profile after a short delay
      setTimeout(() => {
        router.push("/profile");
      }, 1000);
    } catch (err: any) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#EEF7E8]">
        <div className="flex items-center gap-3 text-[#4F7A5A]">
          <span className="h-6 w-6 border-2 border-[#4F7A5A]/30 border-t-[#4F7A5A] rounded-full animate-spin" />
          Loading profile...
        </div>
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-gradient-to-br from-[#EEF7E8] via-[#F8F7EC] to-[#F5F5DC] px-6 py-12">

      <div className="max-w-3xl mx-auto">

        {/* Back button */}

        <Link
          href="/profile"
          className="inline-flex items-center gap-2 text-[#4F7A5A] font-semibold mb-6 hover:underline"
        >
          <FaArrowLeft />
          Back to Profile
        </Link>

        {/* Card */}

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 md:p-10"
        >

          <h1 className="text-4xl font-bold text-[#2F3A2F]">
            Edit Profile
          </h1>

          <p className="text-gray-600 mt-2">
            Update your SignBridge account information.
          </p>

          {/* Error */}

          {error && (
            <div className="mt-6 rounded-xl bg-red-50 border border-red-200 text-red-600 px-4 py-3">
              {error}
            </div>
          )}

          {/* Success */}

          {success && (
            <div className="mt-6 rounded-xl bg-green-50 border border-green-200 text-green-700 px-4 py-3">
              {success}
            </div>
          )}

          <form onSubmit={handleSave} className="mt-8">

            {/* Username */}

            <div className="mb-6">

              <label className="font-semibold text-[#2F3A2F]">
                Username
              </label>

              <div className="mt-2 flex items-center border rounded-xl bg-white px-4 py-3 focus-within:ring-2 focus-within:ring-[#4F7A5A]">

                <FaUser className="text-gray-400" />

                <input
                  type="text"
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value)
                  }
                  className="ml-3 w-full outline-none bg-transparent"
                  placeholder="Enter username"
                />

              </div>

            </div>

            {/* Email */}

            <div className="mb-6">

              <label className="font-semibold text-[#2F3A2F]">
                Email Address
              </label>

              <div className="mt-2 flex items-center border rounded-xl bg-white px-4 py-3 focus-within:ring-2 focus-within:ring-[#4F7A5A]">

                <FaEnvelope className="text-gray-400" />

                <input
                  type="email"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  className="ml-3 w-full outline-none bg-transparent"
                  placeholder="you@example.com"
                />

              </div>

            </div>

            {/* Phone */}

            <div className="mb-6">

              <label className="font-semibold text-[#2F3A2F]">
                Phone Number
              </label>

              <div className="mt-2 flex items-center border rounded-xl bg-white px-4 py-3 focus-within:ring-2 focus-within:ring-[#4F7A5A]">

                <FaPhone className="text-gray-400" />

                <input
                  type="tel"
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value)
                  }
                  className="ml-3 w-full outline-none bg-transparent"
                  placeholder="Enter phone number"
                />

              </div>

            </div>

            {/* Address */}

            <div className="mb-6">

              <label className="font-semibold text-[#2F3A2F]">
                Address
              </label>

              <div className="mt-2 flex items-center border rounded-xl bg-white px-4 py-3 focus-within:ring-2 focus-within:ring-[#4F7A5A]">

                <FaMapMarkerAlt className="text-gray-400" />

                <input
                  type="text"
                  value={address}
                  onChange={(e) =>
                    setAddress(e.target.value)
                  }
                  className="ml-3 w-full outline-none bg-transparent"
                  placeholder="Enter your address"
                />

              </div>

            </div>

            {/* Bio */}

            <div className="mb-8">

              <label className="font-semibold text-[#2F3A2F]">
                Bio
              </label>

              <div className="mt-2 flex items-start border rounded-xl bg-white px-4 py-3 focus-within:ring-2 focus-within:ring-[#4F7A5A]">

                <FaInfoCircle className="text-gray-400 mt-1" />

                <textarea
                  value={bio}
                  onChange={(e) =>
                    setBio(e.target.value)
                  }
                  rows={4}
                  className="ml-3 w-full outline-none bg-transparent resize-none"
                  placeholder="Tell us something about yourself..."
                />

              </div>

            </div>

            {/* Save button */}

            <motion.button
              type="submit"
              disabled={saving}
              whileHover={{
                scale: saving ? 1 : 1.02,
              }}
              whileTap={{
                scale: saving ? 1 : 0.98,
              }}
              className="w-full bg-[#4F7A5A] hover:bg-[#3E6247] text-white py-4 rounded-xl font-semibold shadow-lg disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >

              {saving ? (
                <>
                  <span className="h-5 w-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <FaSave />
                  Save Changes
                </>
              )}

            </motion.button>

          </form>

        </motion.div>

      </div>

    </section>
  );
}