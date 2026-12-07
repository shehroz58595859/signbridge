"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowLeft,
  FaCheckCircle,
  FaGoogle,
} from "react-icons/fa";
import { useGoogleLogin } from "@react-oauth/google";
import { sendOtpApi, verifyOtpApi, googleAuthApi } from "@/lib/api";

/* Dynamically import Lottie so it doesn't block page load */
const Lottie = dynamic(() => import("lottie-react"), {
  ssr: false,
  loading: () => (
    <div className="w-[430px] h-[400px] bg-green-100/30 rounded-3xl animate-pulse" />
  ),
});
import heroAnimation from "@/public/animations/hero.json";

export default function RegisterPage() {
  const router = useRouter();

  // ── Registration form state ───────────────────────────
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ── OTP verification state ────────────────────────────
  const [step, setStep] = useState<"form" | "otp">("form");
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [otpSuccess, setOtpSuccess] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // ── Resend cooldown timer ─────────────────────────────
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  // ── Step 1: Submit registration form → send OTP ───────
  async function handleRegister() {
    setError("");
    setSuccess("");

    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    // Gmail-only validation
    if (!email.toLowerCase().endsWith("@gmail.com")) {
      setError("Only Gmail addresses (@gmail.com) are allowed. Please use your real Gmail email.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      await sendOtpApi({
        name,
        email,
        password,
        confirm_password: confirmPassword,
      });

      // Move to OTP step
      setStep("otp");
      setResendCooldown(60);
      setOtpDigits(["", "", "", "", "", ""]);
      setOtpError("");
      setOtpSuccess("");

      // Focus the first OTP input
      setTimeout(() => otpInputRefs.current[0]?.focus(), 100);

    } catch (err: any) {
      setError(err.message || "Failed to send verification code.");
    } finally {
      setLoading(false);
    }
  }

  // ── Step 2: Verify OTP code ───────────────────────────
  async function handleVerifyOtp() {
    const code = otpDigits.join("");

    if (code.length !== 6) {
      setOtpError("Please enter the complete 6-digit code.");
      return;
    }

    setOtpLoading(true);
    setOtpError("");
    setOtpSuccess("");

    try {
      await verifyOtpApi({
        email,
        otp_code: code,
      });

      setOtpSuccess("Email verified! Account created successfully! Redirecting to login...");
      setTimeout(() => router.push("/login"), 2000);

    } catch (err: any) {
      setOtpError(err.message || "Verification failed.");
    } finally {
      setOtpLoading(false);
    }
  }

  // ── Resend OTP ────────────────────────────────────────
  async function handleResendOtp() {
    if (resendCooldown > 0) return;

    setOtpError("");
    setOtpSuccess("");
    setOtpLoading(true);

    try {
      await sendOtpApi({
        name,
        email,
        password,
        confirm_password: confirmPassword,
      });

      setResendCooldown(60);
      setOtpDigits(["", "", "", "", "", ""]);
      setOtpSuccess("New verification code sent! Check your Gmail inbox.");

      setTimeout(() => otpInputRefs.current[0]?.focus(), 100);

    } catch (err: any) {
      setOtpError(err.message || "Failed to resend code.");
    } finally {
      setOtpLoading(false);
    }
  }

  // ── OTP input handlers ────────────────────────────────
  function handleOtpChange(index: number, value: string) {
    // Only allow digits
    if (value && !/^\d$/.test(value)) return;

    const newDigits = [...otpDigits];
    newDigits[index] = value;
    setOtpDigits(newDigits);

    // Auto-focus next input
    if (value && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 digits are entered
    if (value && index === 5 && newDigits.every((d) => d !== "")) {
      setTimeout(() => handleVerifyOtp(), 100);
    }
  }

  function handleOtpKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
    if (e.key === "Enter") {
      handleVerifyOtp();
    }
  }

  function handleOtpPaste(e: React.ClipboardEvent) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;

    const newDigits = [...otpDigits];
    for (let i = 0; i < 6; i++) {
      newDigits[i] = pasted[i] || "";
    }
    setOtpDigits(newDigits);

    // Focus the next empty slot or last
    const nextEmpty = newDigits.findIndex((d) => d === "");
    otpInputRefs.current[nextEmpty === -1 ? 5 : nextEmpty]?.focus();

    // Auto-submit if all filled
    if (pasted.length === 6) {
      setTimeout(() => handleVerifyOtp(), 100);
    }
  }

  // ── Google Sign-Up (Real OAuth Popup) ─────────────────
  const googleSignUp = useGoogleLogin({
    flow: "implicit",
    onSuccess: async (tokenResponse) => {
      setError("");
      setLoading(true);
      try {
        const data = await googleAuthApi({
          access_token: tokenResponse.access_token,
        });

        // Store tokens and redirect
        const storage = localStorage;
        storage.setItem("access", data.access);
        storage.setItem("refresh", data.refresh);
        storage.setItem("user", JSON.stringify(data.user));

        router.push("/dashboard");
      } catch (err: any) {
        setError(err.message || "Google sign-up failed.");
      } finally {
        setLoading(false);
      }
    },
    onError: (errorResponse) => {
      console.error("Google sign-up error:", errorResponse);
      setError("Google sign-up was cancelled or failed. Please try again.");
    },
  });

  function handleGoogleSignUp() {
    setError("");
    googleSignUp();
  }

  return (
    <section className="min-h-screen bg-gradient-to-br from-[#EEF7E8] via-[#F8F7EC] to-[#F5F5DC] flex items-center justify-center px-6 py-12">

      <div className="max-w-7xl w-full grid lg:grid-cols-2 gap-16 items-center">

        {/* Left */}
        <motion.div
          initial={{ opacity: 0, x: -80 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="hidden lg:flex justify-center"
        >
          <div className="w-[430px]">
            <Lottie animationData={heroAnimation} loop />
          </div>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, x: 80 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <AnimatePresence mode="wait">

            {/* ═══════════════════════════════════════════════ */}
            {/* STEP 1: Registration Form                      */}
            {/* ═══════════════════════════════════════════════ */}

            {step === "form" && (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl p-10">

                  <h1 className="text-5xl font-bold text-[#2F3A2F]">
                    Create Account
                  </h1>

                  <p className="text-gray-600 mt-4">
                    Join SignBridge today. Use your real Gmail address — we&apos;ll send a verification code.
                  </p>

                  {error && (
                    <div className="mt-6 rounded-xl border border-red-300 bg-red-100 text-red-600 px-4 py-3">
                      {error}
                    </div>
                  )}

                  {success && (
                    <div className="mt-6 rounded-xl border border-green-300 bg-green-100 text-green-700 px-4 py-3">
                      {success}
                    </div>
                  )}

                  {/* Full Name */}
                  <div className="mt-8">
                    <label className="font-semibold">Full Name</label>
                    <div className="mt-2 flex items-center border rounded-xl px-4 py-3 bg-white">
                      <FaUser className="text-gray-400" />
                      <input
                        type="text"
                        placeholder="Muhammad Shehroz"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="ml-3 w-full outline-none"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="mt-6">
                    <label className="font-semibold">Gmail Address</label>
                    <div className="mt-2 flex items-center border rounded-xl px-4 py-3 bg-white">
                      <FaEnvelope className="text-gray-400" />
                      <input
                        type="email"
                        placeholder="you@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="ml-3 w-full outline-none"
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-1 ml-1">
                      Only @gmail.com addresses are accepted
                    </p>
                  </div>

                  {/* Password */}
                  <div className="mt-6">
                    <label className="font-semibold">Password</label>
                    <div className="mt-2 flex items-center border rounded-xl px-4 py-3 bg-white">
                      <FaLock className="text-gray-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="At least 8 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="ml-3 w-full outline-none"
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)}>
                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div className="mt-6">
                    <label className="font-semibold">Confirm Password</label>
                    <div className="mt-2 flex items-center border rounded-xl px-4 py-3 bg-white">
                      <FaLock className="text-gray-400" />
                      <input
                        type={showConfirm ? "text" : "password"}
                        placeholder="Repeat password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="ml-3 w-full outline-none"
                      />
                      <button type="button" onClick={() => setShowConfirm(!showConfirm)}>
                        {showConfirm ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleRegister}
                    disabled={loading}
                    className="w-full mt-8 bg-[#4F7A5A] text-white py-4 rounded-xl font-semibold hover:bg-[#3E6247] transition disabled:opacity-60"
                  >
                    {loading ? "Sending Verification Code..." : "Create Account"}
                  </button>

                  {/* Divider */}
                  <div className="flex items-center gap-4 my-8">
                    <div className="flex-1 h-px bg-gray-300" />
                    <span className="text-gray-500">OR</span>
                    <div className="flex-1 h-px bg-gray-300" />
                  </div>

                  {/* Google Sign-Up — Real OAuth Popup */}
                  <button
                    onClick={handleGoogleSignUp}
                    disabled={loading}
                    className="w-full border rounded-xl py-4 flex justify-center items-center gap-3 hover:bg-gray-50 transition font-semibold text-gray-700 disabled:opacity-60"
                  >
                    <FaGoogle className="text-red-500 text-xl" />
                    Sign up with Google
                  </button>

                  <p className="text-center mt-8 text-gray-600">
                    Already have an account?{" "}
                    <Link href="/login" className="text-[#4F7A5A] font-semibold">
                      Login
                    </Link>
                  </p>

                </div>
              </motion.div>
            )}

            {/* ═══════════════════════════════════════════════ */}
            {/* STEP 2: OTP Verification                       */}
            {/* ═══════════════════════════════════════════════ */}

            {step === "otp" && (
              <motion.div
                key="otp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl p-10 text-center">

                  {/* Back button */}
                  <button
                    onClick={() => {
                      setStep("form");
                      setOtpError("");
                      setOtpSuccess("");
                    }}
                    className="flex items-center gap-2 text-gray-500 hover:text-[#4F7A5A] transition mb-6"
                  >
                    <FaArrowLeft /> Back
                  </button>

                  {/* Email icon */}
                  <div className="w-20 h-20 mx-auto bg-[#EEF7E8] rounded-full flex items-center justify-center mb-6">
                    <FaEnvelope className="text-[#4F7A5A] text-3xl" />
                  </div>

                  <h2 className="text-3xl font-bold text-[#2F3A2F]">
                    Verify Your Email
                  </h2>

                  <p className="text-gray-600 mt-3">
                    We&apos;ve sent a 6-digit code to
                  </p>
                  <p className="font-semibold text-[#4F7A5A] text-lg">
                    {email}
                  </p>
                  <p className="text-gray-500 text-sm mt-1">
                    Check your Gmail inbox (and spam folder)
                  </p>

                  {otpError && (
                    <div className="mt-6 rounded-xl border border-red-300 bg-red-100 text-red-600 px-4 py-3 text-sm">
                      {otpError}
                    </div>
                  )}

                  {otpSuccess && (
                    <div className="mt-6 rounded-xl border border-green-300 bg-green-100 text-green-700 px-4 py-3 text-sm flex items-center justify-center gap-2">
                      <FaCheckCircle /> {otpSuccess}
                    </div>
                  )}

                  {/* OTP Input Boxes */}
                  <div className="flex justify-center gap-3 mt-8">
                    {otpDigits.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => { otpInputRefs.current[index] = el; }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        onPaste={index === 0 ? handleOtpPaste : undefined}
                        className="w-14 h-16 text-center text-2xl font-bold border-2 rounded-xl outline-none
                          focus:border-[#4F7A5A] focus:ring-2 focus:ring-[#4F7A5A]/20
                          transition-all duration-200 bg-white"
                      />
                    ))}
                  </div>

                  {/* Verify Button */}
                  <button
                    onClick={handleVerifyOtp}
                    disabled={otpLoading || otpDigits.join("").length !== 6}
                    className="w-full mt-8 bg-[#4F7A5A] text-white py-4 rounded-xl font-semibold hover:bg-[#3E6247] transition disabled:opacity-60"
                  >
                    {otpLoading ? "Verifying..." : "Verify Email"}
                  </button>

                  {/* Resend */}
                  <div className="mt-6">
                    {resendCooldown > 0 ? (
                      <p className="text-gray-500 text-sm">
                        Resend code in <span className="font-semibold text-[#4F7A5A]">{resendCooldown}s</span>
                      </p>
                    ) : (
                      <button
                        onClick={handleResendOtp}
                        disabled={otpLoading}
                        className="text-[#4F7A5A] font-semibold hover:underline text-sm disabled:opacity-60"
                      >
                        Resend Verification Code
                      </button>
                    )}
                  </div>

                  {/* Expiry notice */}
                  <p className="text-xs text-gray-400 mt-4">
                    Code expires in 10 minutes
                  </p>

                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </motion.div>

      </div>
    </section>
  );
}