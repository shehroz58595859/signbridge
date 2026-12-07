"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaGoogle,
} from "react-icons/fa";
import { useGoogleLogin } from "@react-oauth/google";
import { loginApi, googleAuthApi } from "@/lib/api";

/* Dynamically import Lottie so it doesn't block page load */
const Lottie = dynamic(() => import("lottie-react"), {
  ssr: false,
  loading: () => (
    <div className="w-[450px] h-[400px] bg-green-100/30 rounded-3xl animate-pulse" />
  ),
});
import heroAnimation from "@/public/animations/hero.json";

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // If already logged in, go to dashboard
  useEffect(() => {
    const token =
      localStorage.getItem("access") || sessionStorage.getItem("access");
    if (token) router.replace("/dashboard");
  }, [router]);

  async function handleLogin() {
    setError("");

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const data = await loginApi({ username: email, password });

      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem("access", data.access);
      storage.setItem("refresh", data.refresh);
      storage.setItem("user", JSON.stringify(data.user));

      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  }

  // ── Real Google OAuth Login ──────────────────────────────
  // Uses Google's official OAuth popup to authenticate the user.
  // The "implicit" flow gets an access_token, which we exchange
  // for user info via Google's userinfo API on the backend.
  // The "code" flow is another option but requires more setup.

  const googleLogin = useGoogleLogin({
    flow: "implicit",
    onSuccess: async (tokenResponse) => {
      setError("");
      setLoading(true);
      try {
        // Send the Google access token to our backend
        const data = await googleAuthApi({
          access_token: tokenResponse.access_token,
        });

        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem("access", data.access);
        storage.setItem("refresh", data.refresh);
        storage.setItem("user", JSON.stringify(data.user));

        router.push("/dashboard");
      } catch (err: any) {
        setError(err.message || "Google authentication failed.");
      } finally {
        setLoading(false);
      }
    },
    onError: (errorResponse) => {
      console.error("Google login error:", errorResponse);
      setError("Google sign-in was cancelled or failed. Please try again.");
    },
  });

  function handleGoogleLogin() {
    setError("");
    googleLogin();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") handleLogin();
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
          <div className="relative">
            <div className="absolute inset-0 bg-green-300/30 blur-3xl rounded-full animate-pulse" />
            <div className="relative z-10 w-[450px]">
              <Lottie animationData={heroAnimation} loop />
            </div>
          </div>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, x: 80 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl p-10">

            <h1 className="text-5xl font-bold text-[#2F3A2F]">
              Welcome Back 👋
            </h1>

            <p className="text-gray-600 mt-4">
              Sign in to continue using SignBridge.
            </p>

            {error && (
              <div className="mt-6 bg-red-100 text-red-700 border border-red-300 rounded-lg p-3">
                {error}
              </div>
            )}

            {/* Email */}
            <div className="mt-8">
              <label className="font-semibold text-[#2F3A2F]">
                Email Address
              </label>
              <div className="mt-2 flex items-center border rounded-xl bg-white px-4 py-3">
                <FaEnvelope className="text-gray-400" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="ml-3 w-full outline-none bg-transparent"
                />
              </div>
            </div>

            {/* Password */}
            <div className="mt-6">
              <label className="font-semibold text-[#2F3A2F]">
                Password
              </label>
              <div className="mt-2 flex items-center border rounded-xl bg-white px-4 py-3">
                <FaLock className="text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="ml-3 w-full outline-none bg-transparent"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <FaEyeSlash className="text-gray-500" /> : <FaEye className="text-gray-500" />}
                </button>
              </div>
            </div>

            {/* Remember + Forgot */}
            <div className="flex justify-between items-center mt-6">
              <label className="flex items-center gap-2 text-gray-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember Me
              </label>
              <Link href="/forgot-password" className="text-[#4F7A5A] hover:underline">
                Forgot Password?
              </Link>
            </div>

            {/* Login Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              disabled={loading}
              onClick={handleLogin}
              className="w-full mt-8 bg-[#4F7A5A] text-white py-4 rounded-xl font-semibold shadow-lg hover:bg-[#3E6247] transition disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login"}
            </motion.button>

            {/* Divider */}
            <div className="flex items-center gap-4 my-8">
              <div className="flex-1 h-px bg-gray-300" />
              <span className="text-gray-500">OR</span>
              <div className="flex-1 h-px bg-gray-300" />
            </div>

            {/* Google — Real OAuth Popup */}
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full border rounded-xl py-4 flex justify-center items-center gap-3 hover:bg-gray-50 transition font-semibold text-gray-700 disabled:opacity-60"
            >
              <FaGoogle className="text-red-500 text-xl" />
              Continue with Google
            </button>

            {/* Register link */}
            <p className="text-center mt-8 text-gray-600">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="text-[#4F7A5A] font-semibold hover:underline">
                Create Account
              </Link>
            </p>

          </div>
        </motion.div>

      </div>
    </section>
  );
}