"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export default function Hero() {
  const router = useRouter();

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#EEF7E8] via-[#F3F8EE] to-[#F5F5DC] py-28 px-6">

      {/* ================= Animated Background ================= */}

      <div className="absolute inset-0 overflow-hidden">

        {/* Blob 1 */}
        <motion.div
          className="absolute w-[420px] h-[420px] rounded-full bg-green-300/20 blur-3xl"
          animate={{
            x: [0, 120, 0],
            y: [0, 80, 0],
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            top: "-120px",
            left: "-120px",
          }}
        />

        {/* Blob 2 */}
        <motion.div
          className="absolute w-[350px] h-[350px] rounded-full bg-emerald-300/20 blur-3xl"
          animate={{
            x: [0, -100, 0],
            y: [0, 100, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 22,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            top: "20%",
            right: "-120px",
          }}
        />

        {/* Blob 3 */}
        <motion.div
          className="absolute w-[260px] h-[260px] rounded-full bg-lime-200/20 blur-3xl"
          animate={{
            x: [0, 50, 0],
            y: [0, -70, 0],
          }}
          transition={{
            duration: 16,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            bottom: "-80px",
            left: "35%",
          }}
        />

        {/* Floating Particles — reduced from 10 to 5 for less CPU paint work */}
        {[...Array(5)].map((_, index) => (
          <motion.div
            key={index}
            className="absolute w-3 h-3 rounded-full bg-white/40"
            style={{
              left: `${10 + index * 18}%`,
              top: `${15 + (index % 3) * 22}%`,
            }}
            animate={{
              y: [0, -25, 0],
              opacity: [0.2, 1, 0.2],
              scale: [1, 1.4, 1],
            }}
            transition={{
              duration: 3 + index * 0.8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}

      </div>

      {/* ================= Hero Content ================= */}

      <div className="relative z-10 max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-16">

        {/* ================= Left Side ================= */}

        <div className="flex-1 text-center lg:text-left">

          <motion.h1
            className="text-6xl lg:text-7xl font-extrabold leading-tight text-[#2F3A2F]"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            AI Powered
            <br />
            Sign Language
            <span className="text-[#4F7A5A]">
              {" "}Recognition
            </span>
          </motion.h1>

          <motion.p
            className="mt-8 text-xl text-[#6B6B5E] max-w-xl leading-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: 0.2,
            }}
          >
            Break communication barriers using Artificial Intelligence.
            Translate sign language into text and natural speech instantly,
            making conversations easier for everyone.
          </motion.p>

          <motion.div
            className="mt-10 flex flex-wrap justify-center lg:justify-start gap-5"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: 0.4,
            }}
          >

            {/* Start Recognition */}

            <motion.button
              onClick={() => router.push("/login")}
              animate={{
                scale: [1, 1.04, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="px-8 py-4 rounded-xl bg-[#4F7A5A] text-white font-semibold shadow-xl hover:bg-[#3E6247] hover:scale-110 transition-all duration-300"
            >
              Start Recognition
            </motion.button>

            {/* Learn More */}

            <button
              onClick={() => router.push("/about")}
              className="px-8 py-4 rounded-xl border-2 border-[#4F7A5A] text-[#4F7A5A] font-semibold hover:bg-[#4F7A5A] hover:text-white transition-all duration-300"
            >
              Learn More
            </button>

          </motion.div>

        </div>

        {/* ================= Right Side ================= */}

        <motion.div
          className="flex-1 flex justify-center"
          initial={{
            opacity: 0,
            x: 80,
          }}
          animate={{
            opacity: 1,
            x: 0,
            y: [0, -12, 0],
          }}
          transition={{
            opacity: {
              duration: 1,
            },
            x: {
              duration: 1,
            },
            y: {
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            },
          }}
        >

          <div className="relative w-96 h-96 lg:w-[480px] lg:h-[480px]">

            {/* Green Glow */}

            <div className="absolute inset-0 rounded-full bg-green-300/30 blur-3xl animate-pulse" />

            {/* Beige Glow */}

            <div className="absolute inset-8 rounded-full bg-[#F5F5DC]/60 blur-2xl" />

            {/* ================= Hero Video ================= */}
            {/* preload="none" prevents the 2.2 MB video from blocking page load */}

            <div className="relative z-10 w-full h-full overflow-hidden rounded-3xl shadow-2xl">

              <video
                src="/videos/hero-video.mp4"
                autoPlay
                loop
                muted
                playsInline
                preload="none"
                className="w-full h-full object-cover"
              />

            </div>

          </div>

        </motion.div>

      </div>

    </section>
  );
}