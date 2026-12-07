import { motion } from "framer-motion";
import {
  FaRobot,
  FaVolumeUp,
  FaHistory,
  FaGlobe,
} from "react-icons/fa";

const features = [
  {
    title: "AI Recognition",
    description:
      "Recognize sign language instantly using Artificial Intelligence with high accuracy.",
    icon: <FaRobot />,
  },
  {
    title: "Speech Output",
    description:
      "Convert recognized signs into natural sounding speech in real time.",
    icon: <FaVolumeUp />,
  },
  {
    title: "History",
    description:
      "Save all previous translations so you can review them anytime.",
    icon: <FaHistory />,
  },
  {
    title: "Multi-Language",
    description:
      "Translate recognized signs into multiple languages for better communication.",
    icon: <FaGlobe />,
  },
];

export default function Features() {
  return (
    <motion.section
      className="py-24 px-6 bg-[#F5F5DC]"
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: true }}
    >
      <div className="max-w-7xl mx-auto">

        {/* Heading */}
        <motion.h2
          className="text-5xl font-bold text-center text-[#2F3A2F]"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          Powerful Features
        </motion.h2>

        <motion.p
          className="text-[#6B6B5E] text-center mt-5 max-w-3xl mx-auto text-lg leading-8"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
        >
          SignBridge combines Artificial Intelligence, Computer Vision,
          and Speech Technology to help deaf and hearing people communicate
          naturally without barriers.
        </motion.p>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-16">

          {features.map((feature, index) => (

            <motion.div
              key={index}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: index * 0.2,
              }}
              viewport={{ once: true }}
              whileHover={{
                y: -10,
                scale: 1.03,
              }}
              className="bg-[#EEF7E8] rounded-3xl p-8 border border-[#D7E8D1] shadow-lg hover:shadow-2xl transition-all duration-300"
            >

              {/* Icon */}
              <div className="w-20 h-20 mx-auto rounded-full bg-[#4F7A5A] text-white flex items-center justify-center text-4xl shadow-lg mb-6">
                {feature.icon}
              </div>

              {/* Title */}
              <h3 className="text-2xl font-bold text-center text-[#2F3A2F] mb-4">
                {feature.title}
              </h3>

              {/* Description */}
              <p className="text-center text-[#6B6B5E] leading-7">
                {feature.description}
              </p>

            </motion.div>

          ))}

        </div>

      </div>
    </motion.section>
  );
}