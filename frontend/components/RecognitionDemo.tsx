"use client";

import { motion } from "framer-motion";
import {
  FaCamera,
  FaPlay,
  FaCheckCircle,
  FaBrain,
  FaMicrophone,
} from "react-icons/fa";

export default function RecognitionDemo() {
  return (
    <section className="py-28 px-6 bg-[#EEF7E8] overflow-hidden">

      <div className="max-w-7xl mx-auto">

        {/* Heading */}

        <motion.h2
          className="text-5xl font-bold text-center text-[#2F3A2F]"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: false }}
        >
          Live AI Recognition Demo
        </motion.h2>

        <motion.p
          className="text-center text-gray-600 mt-5 max-w-3xl mx-auto text-lg"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          viewport={{ once: false }}
        >
          Experience how SignBridge recognizes sign language in real time,
          converts it into readable text, and generates natural speech using
          Artificial Intelligence.
        </motion.p>

        {/* Main Grid */}

        <div className="grid lg:grid-cols-2 gap-12 mt-20">

          {/* Camera Card */}

          <motion.div
            initial={{ opacity: 0, x: -80 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: false }}
            className="relative bg-white rounded-3xl shadow-2xl p-8 overflow-hidden"
          >

            {/* Animated Scan Line */}

            <motion.div
              className="absolute left-0 right-0 h-1 bg-green-500 opacity-70"
              animate={{
                top: ["0%", "100%", "0%"],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "linear",
              }}
            />

            {/* Camera Area */}

            <div className="border-4 border-dashed border-green-300 rounded-2xl h-[380px] flex flex-col items-center justify-center bg-[#F5F5DC]">

              <motion.div
                animate={{
                  scale: [1, 1.08, 1],
                  rotate: [0, 3, -3, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                }}
              >
                <FaCamera className="text-7xl text-[#4F7A5A]" />
              </motion.div>

              <h3 className="text-2xl font-bold mt-6 text-[#2F3A2F]">
                Camera Preview
              </h3>

              <p className="text-gray-600 mt-3">
                Waiting for camera...
              </p>

            </div>

          </motion.div>

          {/* AI Output */}

          <motion.div
            initial={{ opacity: 0, x: 80 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: false }}
            className="bg-white rounded-3xl shadow-2xl p-10"
          >

            <div className="flex items-center gap-4">

              <FaBrain className="text-5xl text-[#4F7A5A]" />

              <div>

                <h3 className="text-3xl font-bold text-[#2F3A2F]">
                  AI Recognition
                </h3>

                <p className="text-gray-500">
                  Live Prediction
                </p>

              </div>

            </div>

            {/* Recognized Text */}

            <div className="mt-12">

              <p className="text-gray-500 text-lg">
                Recognized Sign
              </p>

              <motion.h1
                animate={{
                  scale: [1, 1.05, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                }}
                className="text-6xl font-extrabold text-[#4F7A5A] mt-3"
              >
                HELLO 👋
              </motion.h1>

            </div>

            {/* Confidence */}

            <div className="mt-12">

              <div className="flex justify-between">

                <span className="font-semibold">
                  Confidence
                </span>

                <span className="font-bold text-[#4F7A5A]">
                  98%
                </span>

              </div>

              <div className="w-full h-4 bg-gray-200 rounded-full mt-3 overflow-hidden">

                <motion.div
                  className="h-full bg-[#4F7A5A]"
                  initial={{ width: 0 }}
                  whileInView={{ width: "98%" }}
                  transition={{
                    duration: 2,
                  }}
                  viewport={{ once: false }}
                />

              </div>

            </div>

            {/* AI Status */}

            <div className="grid grid-cols-3 gap-6 mt-12">

              <div className="text-center">

                <FaCheckCircle className="mx-auto text-3xl text-green-500" />

                <p className="mt-3 text-sm">
                  Camera Ready
                </p>

              </div>

              <div className="text-center">

                <FaBrain className="mx-auto text-3xl text-green-500" />

                <p className="mt-3 text-sm">
                  AI Loaded
                </p>

              </div>

              <div className="text-center">

                <FaMicrophone className="mx-auto text-3xl text-green-500" />

                <p className="mt-3 text-sm">
                  Speech Ready
                </p>

              </div>

            </div>

            {/* Button */}

            <motion.button
              whileHover={{
                scale: 1.05,
              }}
              whileTap={{
                scale: 0.95,
              }}
              className="mt-12 w-full bg-[#4F7A5A] text-white py-4 rounded-2xl text-lg font-semibold flex items-center justify-center gap-3 shadow-xl"
            >
              <FaPlay />

              Play Voice
            </motion.button>

          </motion.div>

        </div>

      </div>

    </section>
  );
}