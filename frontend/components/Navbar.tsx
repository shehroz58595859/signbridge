import Link from "next/link";

export default function Navbar() {
  return (
    <header className="sticky top-4 z-50 px-6">
      <nav className="max-w-7xl mx-auto flex items-center justify-between bg-[#F5F5DC]/90 backdrop-blur-lg border border-[#D7E8D1] rounded-2xl shadow-lg px-10 py-4">

        {/* Logo */}
        <Link
          href="/"
          className="text-3xl font-extrabold tracking-tight text-[#2F3A2F]"
        >
          Sign<span className="text-[#4F7A5A]">Bridge</span>
        </Link>

        {/* Navigation */}
        <ul className="hidden lg:flex items-center gap-12 text-[#2F3A2F] font-medium">

          <li>
            <Link
              href="/"
              className="transition-all duration-300 hover:text-[#4F7A5A]"
            >
              Home
            </Link>
          </li>

          <li>
            <Link
              href="/about"
              className="transition-all duration-300 hover:text-[#4F7A5A]"
            >
              About
            </Link>
          </li>

          <li>
            <Link
              href="/recognition"
              className="transition-all duration-300 hover:text-[#4F7A5A]"
            >
              Recognition
            </Link>
          </li>

          <li>
            <Link
              href="/history"
              className="transition-all duration-300 hover:text-[#4F7A5A]"
            >
              History
            </Link>
          </li>

          <li>
            <Link
              href="/contact"
              className="transition-all duration-300 hover:text-[#4F7A5A]"
            >
              Contact
            </Link>
          </li>

        </ul>

        {/* Login Button */}
        <div className="ml-10">
          <Link
            href="/login"
            className="bg-[#4F7A5A] text-white px-7 py-3 rounded-xl font-semibold shadow-md hover:bg-[#3E6247] hover:scale-105 transition-all duration-300"
          >
            Login
          </Link>
        </div>

      </nav>
    </header>
  );
}