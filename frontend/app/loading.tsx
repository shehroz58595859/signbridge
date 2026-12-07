export default function Loading() {
  return (
    <div className="min-h-screen bg-[#F5F5DC] flex flex-col items-center justify-center gap-6">

      {/* Logo */}
      <h1 className="text-4xl font-extrabold text-[#2F3A2F]">
        Sign<span className="text-[#4F7A5A]">Bridge</span>
      </h1>

      {/* Spinner */}
      <div className="w-10 h-10 border-4 border-[#D7E8D1] border-t-[#4F7A5A] rounded-full animate-spin" />

      <p className="text-gray-500 text-sm">Loading...</p>
    </div>
  );
}
