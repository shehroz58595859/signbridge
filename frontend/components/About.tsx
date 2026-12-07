"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  FaCheckCircle,
  FaRobot,
  FaLanguage,
  FaMicrophone,
} from "react-icons/fa";

/* Dynamically import Lottie so it's only loaded when the About
   section scrolls into view, instead of adding to the initial bundle */
const Lottie = dynamic(() => import("lottie-react"), {
  ssr: false,
  loading: () => (
    <div className="w-[420px] h-[400px] bg-green-100/30 rounded-3xl animate-pulse" />
  ),
});

/* Load the animation data lazily too */
import heroAnimation from "@/public/animations/hero.json";

const features = [
  {
    icon: <FaRobot />,
    title: "AI Powered Recognition",
  },
  {
    icon: <FaMicrophone />,
    title: "Speech Generation",
  },
  {
    icon: <FaLanguage />,
    title: "Multi-language Support",
  },
  {
    icon: <FaCheckCircle />,
    title: "Real-time Translation",
  },
];

export default function About() {
  return (
    <section className="py-28 px-6 bg-[#EEF7E8] overflow-hidden">

      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">

        {/* Left Side */}

        <motion.div
          initial={{ opacity: 0, x: -80 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: false }}
        >

          <p className="text-[#4F7A5A] font-bold tracking-widest uppercase">
            About SignBridge
          </p>

          <h2 className="text-5xl font-extrabold text-[#2F3A2F] mt-4">
            Breaking Communication Barriers Through AI
          </h2>

          <p className="text-lg text-gray-600 leading-8 mt-8">
            SignBridge combines Artificial Intelligence,
            Computer Vision and Natural Language Processing
            to recognize sign language instantly and convert it
            into readable text and natural speech.

            Our mission is to create an inclusive world where
            everyone can communicate freely regardless of
            language or hearing ability.
          </p>

          {/* Features */}

          <div className="grid grid-cols-2 gap-6 mt-10">

            {features.map((item, index) => (

              <motion.div
                key={index}
                whileHover={{
                  scale: 1.05,
                }}
                className="flex items-center gap-4 bg-white p-5 rounded-2xl shadow-lg"
              >

                <div className="text-3xl text-[#4F7A5A]">
                  {item.icon}
                </div>

                <span className="font-semibold">
                  {item.title}
                </span>

              </motion.div>

            ))}

          </div>

        </motion.div>

        {/* Right Side */}

        <motion.div
          className="relative flex justify-center"
          initial={{ opacity: 0, x: 80 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 1 }}
          viewport={{ once: false }}
        >

          {/* Glow */}

          <div className="absolute w-96 h-96 rounded-full bg-green-300/30 blur-3xl animate-pulse"></div>

          <motion.div
            animate={{
              y: [0, -15, 0],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative z-10 w-[420px]"
          >

            <Lottie
              animationData={heroAnimation}
              loop
            />

          </motion.div>

        </motion.div>

      </div>

    </section>
  );
}