import { motion } from "framer-motion";
import {
  FaCamera,
  FaHandPaper,
  FaBrain,
  FaVolumeUp,
} from "react-icons/fa";

const steps = [
  {
    number: "01",
    title: "Open Camera",
    description:
      "Launch the SignBridge application and allow access to your camera.",
    icon: <FaCamera className="text-white text-4xl" />,
  },
  {
    number: "02",
    title: "Show Your Sign",
    description:
      "Perform your sign language gestures naturally in front of the camera.",
    icon: <FaHandPaper className="text-white text-4xl" />,
  },
  {
    number: "03",
    title: "AI Recognition",
    description:
      "Our AI analyzes your hand movements and recognizes the sign instantly.",
    icon: <FaBrain className="text-white text-4xl" />,
  },
  {
    number: "04",
    title: "Text & Speech",
    description:
      "The recognized sign is converted into readable text and natural speech.",
    icon: <FaVolumeUp className="text-white text-4xl" />,
  },
];

export default function HowItWorks() {
  return (
    <motion.section
      className="py-24 px-6 bg-[#EEF7E8]"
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
          How SignBridge Works
        </motion.h2>

        {/* Description */}
        <motion.p
          className="text-[#6B6B5E] text-center mt-5 max-w-3xl mx-auto text-lg leading-8"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
        >
          Communicating with SignBridge is simple. Follow these four easy
          steps to translate sign language into text and natural speech using
          Artificial Intelligence.
        </motion.p>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-16">

          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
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
              className="bg-[#F5F5DC] rounded-3xl shadow-lg border border-[#D7E8D1] p-8 text-center transition-all duration-300 hover:shadow-2xl"
            >
              {/* Step Number */}
              <div className="text-[#4F7A5A] text-lg font-bold mb-5">
                STEP {step.number}
              </div>

              {/* Icon */}
              <div className="w-20 h-20 rounded-full bg-[#4F7A5A] mx-auto flex items-center justify-center shadow-lg mb-6">
                {step.icon}
              </div>

              {/* Title */}
              <h3 className="text-2xl font-bold text-[#2F3A2F] mb-4">
                {step.title}
              </h3>

              {/* Description */}
              <p className="text-[#6B6B5E] leading-7">
                {step.description}
              </p>

            </motion.div>
          ))}

        </div>

      </div>
    </motion.section>
  );
}