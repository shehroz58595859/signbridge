export default function RegisterLoading() {
  return (
    <section className="min-h-screen bg-gradient-to-br from-[#EEF7E8] via-[#F8F7EC] to-[#F5F5DC] flex items-center justify-center px-6 py-12">
      <div className="max-w-7xl w-full grid lg:grid-cols-2 gap-16 items-center">

        {/* Left animation placeholder */}
        <div className="hidden lg:flex justify-center">
          <div className="w-[430px] h-[400px] bg-white/40 rounded-3xl animate-pulse" />
        </div>

        {/* Card placeholder */}
        <div className="bg-white/50 backdrop-blur-xl rounded-3xl shadow-2xl p-10 space-y-6">
          <div className="h-12 w-72 bg-gray-200 rounded-lg animate-pulse" />
          <div className="h-5 w-56 bg-gray-100 rounded-lg animate-pulse" />
          <div className="h-14 bg-gray-100 rounded-xl animate-pulse" />
          <div className="h-14 bg-gray-100 rounded-xl animate-pulse" />
          <div className="h-14 bg-gray-100 rounded-xl animate-pulse" />
          <div className="h-14 bg-gray-100 rounded-xl animate-pulse" />
          <div className="h-14 bg-[#4F7A5A]/30 rounded-xl animate-pulse" />
        </div>

      </div>
    </section>
  );
}
