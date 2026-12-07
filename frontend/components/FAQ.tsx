"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaChevronDown } from "react-icons/fa";

const faqs = [
  {
    question: "What is SignBridge?",
    answer:
      "SignBridge is an AI-powered platform that translates sign language into text and natural speech in real time.",
  },
  {
    question: "How accurate is the AI recognition?",
    answer:
      "Our AI model is designed to achieve high recognition accuracy using deep learning and computer vision techniques.",
  },
  {
    question: "Does SignBridge work offline?",
    answer:
      "Yes. The AI model can be deployed locally, allowing recognition even without an internet connection.",
  },
  {
    question: "Which sign languages are supported?",
    answer:
      "The platform is designed to support multiple sign languages, with additional languages added over time.",
  },
  {
    question: "Can I convert signs into speech?",
    answer:
      "Absolutely! SignBridge converts recognized signs into readable text and natural speech instantly.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-28 px-6 bg-[#EEF7E8]">

      <div className="max-w-4xl mx-auto">

        <motion.h2
          className="text-5xl font-bold text-center text-[#2F3A2F]"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: false }}
        >
          Frequently Asked Questions
        </motion.h2>

        <motion.p
          className="text-center text-gray-600 mt-5 mb-16"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          viewport={{ once: false }}
        >
          Everything you need to know about SignBridge.
        </motion.p>

        {faqs.map((faq, index) => (

          <motion.div
            key={index}
            className="mb-5 bg-white rounded-2xl shadow-lg overflow-hidden"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{
              delay: index * 0.1,
            }}
            viewport={{ once: false }}
          >

            <button
              onClick={() =>
                setOpenIndex(openIndex === index ? null : index)
              }
              className="w-full flex justify-between items-center p-6 text-left"
            >

              <span className="font-semibold text-lg text-[#2F3A2F]">
                {faq.question}
              </span>

              <motion.div
                animate={{
                  rotate: openIndex === index ? 180 : 0,
                }}
              >
                <FaChevronDown />
              </motion.div>

            </button>

            <AnimatePresence>

              {openIndex === index && (

                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >

                  <div className="px-6 pb-6 text-gray-600 leading-8">
                    {faq.answer}
                  </div>

                </motion.div>

              )}

            </AnimatePresence>

          </motion.div>

        ))}

      </div>

    </section>
  );
}