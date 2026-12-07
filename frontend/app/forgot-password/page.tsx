"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FaEnvelope, FaCheckCircle } from "react-icons/fa";
import { forgotPasswordApi } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleReset() {
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);

    try {
      await forgotPasswordApi(email);
      setSent(true);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="min-h-screen bg-gradient-to-br from-[#EEF7E8] via-[#F8F7EC] to-[#F5F5DC] flex items-center justify-center px-6">

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-lg bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl p-10"
      >

        {sent ? (

          /* ─── Success State ─── */
          <div className="text-center">

            <FaCheckCircle className="text-[#4F7A5A] text-7xl mx-auto mb-6" />

            <h1 className="text-4xl font-bold text-[#2F3A2F]">
              Check Your Email
            </h1>

            <p className="mt-4 text-gray-600 leading-7">
              A temporary password has been sent to{" "}
              <span className="font-semibold text-[#4F7A5A]">{email}</span>.
              <br />
              Use it to log in, then change your password immediately.
            </p>

            <Link
              href="/login"
              className="inline-block mt-8 bg-[#4F7A5A] text-white px-8 py-4 rounded-xl font-semibold hover:bg-[#3E6247] transition"
            >
              Back to Login
            </Link>

          </div>

        ) : (

          /* ─── Form State ─── */
          <>

            <h1 className="text-4xl font-bold text-[#2F3A2F]">
              Forgot Password?
            </h1>

            <p className="mt-4 text-gray-600">
              Enter your email and we&apos;ll send you a temporary password.
            </p>

            {error && (
              <div className="mt-6 bg-red-100 text-red-700 border border-red-300 rounded-lg p-3">
                {error}
              </div>
            )}

            <div className="mt-8">
              <label className="font-semibold">Email Address</label>
              <div className="mt-2 flex items-center border rounded-xl bg-white px-4 py-3 focus-within:ring-2 focus-within:ring-[#4F7A5A]">
                <FaEnvelope className="text-gray-400" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleReset()}
                  className="ml-3 w-full outline-none bg-transparent"
                />
              </div>
            </div>

            <button
              onClick={handleReset}
              disabled={loading}
              className="w-full mt-8 bg-[#4F7A5A] text-white py-4 rounded-xl font-semibold hover:bg-[#3E6247] transition disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send Temporary Password"}
            </button>

            <p className="text-center mt-8 text-gray-600">
              Remember your password?{" "}
              <Link href="/login" className="text-[#4F7A5A] font-semibold hover:underline">
                Back to Login
              </Link>
            </p>

          </>

        )}

      </motion.div>

    </section>
  );
}