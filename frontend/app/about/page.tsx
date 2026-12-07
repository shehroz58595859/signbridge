"use client";

import Link from "next/link";
import {
  FaArrowLeft,
  FaHandPaper,
  FaBrain,
  FaLanguage,
  FaVolumeUp,
} from "react-icons/fa";

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#EEF7E8]">

      {/* Header */}
      <header className="bg-[#2F3A2F] text-white px-8 py-6">

        <div className="max-w-6xl mx-auto flex items-center justify-between">

          <h1 className="text-3xl font-extrabold">
            Sign<span className="text-[#9FD39F]">Bridge</span>
          </h1>

          <Link
            href="/"
            className="flex items-center gap-2 text-gray-200 hover:text-white transition"
          >
            <FaArrowLeft />
            Back
          </Link>

        </div>

      </header>

      {/* Content */}
      <section className="max-w-6xl mx-auto px-6 py-16">

        <div className="text-center">

          <h2 className="text-5xl font-bold text-[#2F3A2F]">
            About SignBridge
          </h2>

          <p className="text-gray-600 text-lg mt-5 max-w-3xl mx-auto">
            SignBridge is an AI-powered sign language recognition platform
            designed to help bridge communication between sign language users
            and people who may not understand sign language.
          </p>

        </div>

        {/* Mission */}
        <div className="bg-white rounded-3xl shadow-lg p-8 mt-12">

          <h3 className="text-3xl font-bold text-[#2F3A2F]">
            Our Mission
          </h3>

          <p className="text-gray-600 mt-4 leading-8">
            The goal of SignBridge is to make communication more accessible
            by using artificial intelligence and computer vision to recognize
            sign language and convert it into understandable text and speech.
          </p>

        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">

          <div className="bg-white rounded-2xl shadow-lg p-6">

            <FaHandPaper className="text-4xl text-[#4F7A5A]" />

            <h3 className="text-xl font-bold mt-4">
              Sign Recognition
            </h3>

            <p className="text-gray-600 mt-2">
              Recognizes sign language through a camera using AI and computer
              vision.
            </p>

          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">

            <FaBrain className="text-4xl text-[#4F7A5A]" />

            <h3 className="text-xl font-bold mt-4">
              Artificial Intelligence
            </h3>

            <p className="text-gray-600 mt-2">
              Uses machine learning technology to interpret recognized signs.
            </p>

          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">

            <FaLanguage className="text-4xl text-[#4F7A5A]" />

            <h3 className="text-xl font-bold mt-4">
              Translation
            </h3>

            <p className="text-gray-600 mt-2">
              Converts recognized communication into different supported
              languages.
            </p>

          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">

            <FaVolumeUp className="text-4xl text-[#4F7A5A]" />

            <h3 className="text-xl font-bold mt-4">
              Text to Speech
            </h3>

            <p className="text-gray-600 mt-2">
              Converts recognized text into speech to make communication
              easier.
            </p>

          </div>

        </div>

        {/* Getting Started */}
        <div className="bg-[#2F3A2F] text-white rounded-3xl shadow-lg p-10 mt-8 text-center">

          <h3 className="text-3xl font-bold">
            Want to try SignBridge?
          </h3>

          <p className="text-gray-300 mt-3">
            Create an account and start using the SignBridge recognition
            system.
          </p>

          <Link
            href="/register"
            className="inline-block mt-6 bg-[#4F7A5A] hover:bg-[#3E6247] px-8 py-3 rounded-xl font-semibold transition"
          >
            Create Account
          </Link>

        </div>

      </section>

    </main>
  );
}