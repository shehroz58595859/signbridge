import Link from "next/link";
import {
  FaArrowLeft,
  FaEnvelope,
  FaPhone,
} from "react-icons/fa";

export default function ContactPage() {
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
            <span>Back</span>
          </Link>

        </div>
      </header>

      {/* Main Content */}
      <section className="max-w-5xl mx-auto px-6 py-16">

        {/* Page Heading */}
        <div className="text-center">

          <h2 className="text-5xl font-bold text-[#2F3A2F]">
            Contact Us
          </h2>

          <p className="text-gray-600 text-lg mt-5 max-w-2xl mx-auto">
            Have a question, suggestion, or want to know more about
            SignBridge? Feel free to get in touch.
          </p>

        </div>

        {/* Contact Cards */}
        <div className="grid md:grid-cols-2 gap-8 mt-12">

          {/* Email Card */}
          <a
            href="mailto:shehrozkhan5859@gmail.com"
            className="bg-white rounded-3xl shadow-lg p-10 hover:shadow-xl hover:-translate-y-1 transition duration-300 block"
          >

            <FaEnvelope className="text-5xl text-[#4F7A5A]" />

            <h3 className="text-2xl font-bold text-[#2F3A2F] mt-6">
              Email
            </h3>

            <p className="text-gray-600 mt-3">
              Send us an email for questions, feedback, or support.
            </p>

            <p className="text-[#4F7A5A] font-semibold mt-5 break-all">
              shehrozkhan5859@gmail.com
            </p>

          </a>

          {/* Phone Card */}
          <a
            href="tel:+923170742418"
            className="bg-white rounded-3xl shadow-lg p-10 hover:shadow-xl hover:-translate-y-1 transition duration-300 block"
          >

            <FaPhone className="text-5xl text-[#4F7A5A]" />

            <h3 className="text-2xl font-bold text-[#2F3A2F] mt-6">
              Phone
            </h3>

            <p className="text-gray-600 mt-3">
              You can contact us directly using the phone number below.
            </p>

            <p className="text-[#4F7A5A] font-semibold mt-5">
              0317 0742418
            </p>

          </a>

        </div>

        {/* Message Card */}
        <div className="bg-white rounded-3xl shadow-lg p-10 mt-8 text-center">

          <h3 className="text-2xl font-bold text-[#2F3A2F]">
            We would love to hear from you
          </h3>

          <p className="text-gray-600 mt-4 max-w-2xl mx-auto">
            Your feedback can help improve SignBridge and make the platform
            more useful and accessible.
          </p>

        </div>

      </section>

    </main>
  );
}