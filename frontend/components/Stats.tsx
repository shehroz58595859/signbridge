"use client";

import { motion } from "framer-motion";
import CountUp from "react-countup";
import { useInView } from "react-intersection-observer";
import {
  FaBrain,
  FaGlobe,
  FaHandsHelping,
  FaClock,
} from "react-icons/fa";

const stats = [
  {
    value: 98,
    suffix: "%",
    title: "Recognition Accuracy",
    icon: <FaBrain />,
  },
  {
    value: 50000,
    suffix: "+",
    title: "Signs Processed",
    icon: <FaHandsHelping />,
  },
  {
    value: 15,
    suffix: "+",
    title: "Supported Languages",
    icon: <FaGlobe />,
  },
  {
    value: 24,
    suffix: "/7",
    title: "Availability",
    icon: <FaClock />,
  },
];

export default function Stats() {
  const { ref, inView } = useInView({
    triggerOnce: false,
    threshold: 0.4,
  });

  return (
    <section
      ref={ref}
      className="py-28 px-6 bg-[#F5F5DC]"
    >
      <div className="max-w-7xl mx-auto">

        <motion.h2
          className="text-5xl font-bold text-center text-[#2F3A2F]"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: false }}
        >
          Our Impact
        </motion.h2>

        <motion.p
          className="text-center text-gray-600 mt-5 max-w-2xl mx-auto"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          viewport={{ once: false }}
        >
          SignBridge is designed to make communication easier,
          faster and more accessible through Artificial Intelligence.
        </motion.p>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mt-16">

          {stats.map((stat, index) => (

            <motion.div
              key={index}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: index * 0.15,
              }}
              viewport={{ once: false }}
              whileHover={{
                scale: 1.05,
              }}
              className="bg-white rounded-3xl p-10 shadow-xl text-center"
            >

              <div className="text-5xl text-[#4F7A5A] mb-6 flex justify-center">
                {stat.icon}
              </div>

              <h3 className="text-5xl font-extrabold text-[#2F3A2F]">

                {inView && (
                  <CountUp
                    end={stat.value}
                    duration={2.5}
                  />
                )}

                {stat.suffix}

              </h3>

              <p className="mt-4 text-gray-600">
                {stat.title}
              </p>

            </motion.div>

          ))}

        </div>

      </div>
    </section>
  );
}