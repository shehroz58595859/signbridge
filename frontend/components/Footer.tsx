"use client";

import Link from "next/link";
import {
  FaGithub,
  FaLinkedin,
  FaEnvelope,
  FaHeart,
} from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-[#2F3A2F] text-white pt-20 pb-8 px-6">

      <div className="max-w-7xl mx-auto grid lg:grid-cols-4 gap-12">

        {/* Logo */}

        <div>

          <h2 className="text-4xl font-extrabold">
            Sign<span className="text-[#9FD39F]">Bridge</span>
          </h2>

          <p className="text-gray-300 mt-6 leading-8">
            Breaking communication barriers through
            Artificial Intelligence, Computer Vision
            and Natural Language Processing.
          </p>

        </div>

        {/* Quick Links */}

        <div>

          <h3 className="text-xl font-bold mb-5">
            Quick Links
          </h3>

          <ul className="space-y-3">

            <li><Link href="/">Home</Link></li>
            <li><Link href="/about">About</Link></li>
            <li><Link href="/recognition">Recognition</Link></li>
            <li><Link href="/history">History</Link></li>
            <li><Link href="/contact">Contact</Link></li>

          </ul>

        </div>

        {/* Resources */}

        <div>

          <h3 className="text-xl font-bold mb-5">
            Resources
          </h3>

          <ul className="space-y-3">

            <li>Privacy Policy</li>
            <li>Terms & Conditions</li>
            <li>Documentation</li>
            <li>Support</li>

          </ul>

        </div>

        {/* Contact */}

        <div>

          <h3 className="text-xl font-bold mb-5">
            Contact
          </h3>

          <div className="space-y-4">

            <div className="flex items-center gap-3">
              <FaEnvelope />
              signbridge.ai@gmail.com
            </div>

            <div className="flex gap-5 text-2xl mt-8">

              <FaGithub className="hover:text-[#9FD39F] cursor-pointer transition" />

              <FaLinkedin className="hover:text-[#9FD39F] cursor-pointer transition" />

            </div>

          </div>

        </div>

      </div>

      <div className="border-t border-gray-600 mt-16 pt-8 text-center text-gray-300">

        <p className="flex items-center justify-center gap-2">

          Made with

          <FaHeart className="text-red-400" />

          by Team SignBridge © 2026

        </p>

      </div>

    </footer>
  );
}