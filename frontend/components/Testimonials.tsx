"use client";

import { motion } from "framer-motion";
import { FaStar, FaQuoteLeft } from "react-icons/fa";

const testimonials = [
  {
    name: "Sarah Johnson",
    role: "ASL Student",
    review:
      "SignBridge helped me communicate with my deaf friends more naturally. The recognition is incredibly accurate and easy to use.",
    image: "SJ",
  },
  {
    name: "Ahmed Khan",
    role: "Teacher",
    review:
      "A fantastic AI solution. The speech output is clear and the interface is simple enough for anyone to use.",
    image: "AK",
  },
  {
    name: "Emily Wilson",
    role: "Developer",
    review:
      "The design is beautiful and the AI recognition feels fast. This project has huge real-world potential.",
    image: "EW",
  },
];

export default function Testimonials() {
  return (
    <section className="py-28 px-6 bg-[#F5F5DC]">

      <div className="max-w-7xl mx-auto">

        <motion.h2
          className="text-5xl font-bold text-center text-[#2F3A2F]"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: false }}
        >
          What Our Users Say
        </motion.h2>

        <motion.p
          className="text-center text-gray-600 mt-5 max-w-3xl mx-auto text-lg"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          viewport={{ once: false }}
        >
          See how SignBridge is helping people communicate more easily through
          Artificial Intelligence.
        </motion.p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-20">

          {testimonials.map((user, index) => (

            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: index * 0.2,
              }}
              viewport={{ once: false }}
              whileHover={{
                y: -10,
              }}
              className="bg-white rounded-3xl shadow-xl p-8 relative"
            >

              <FaQuoteLeft className="text-[#4F7A5A] text-3xl mb-6" />

              <p className="text-gray-600 leading-8">
                {user.review}
              </p>

              <div className="flex mt-6 text-yellow-400">
                <FaStar />
                <FaStar />
                <FaStar />
                <FaStar />
                <FaStar />
              </div>

              <div className="flex items-center mt-8">

                <div className="w-14 h-14 rounded-full bg-[#4F7A5A] text-white flex items-center justify-center font-bold text-lg">
                  {user.image}
                </div>

                <div className="ml-4">
                  <h3 className="font-bold text-[#2F3A2F]">
                    {user.name}
                  </h3>

                  <p className="text-gray-500 text-sm">
                    {user.role}
                  </p>
                </div>

              </div>

            </motion.div>

          ))}

        </div>

      </div>

    </section>
  );
}