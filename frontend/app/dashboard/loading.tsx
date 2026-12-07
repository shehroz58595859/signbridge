export default function DashboardLoading() {
  return (
    <div className="flex bg-[#EEF7E8] min-h-screen">

      {/* Sidebar placeholder */}
      <div className="hidden lg:block w-64 bg-white/60 animate-pulse" />

      <main className="flex-1 p-8">

        {/* Topbar placeholder */}
        <div className="h-12 bg-white/60 rounded-xl animate-pulse" />

        {/* Welcome placeholder */}
        <div className="mt-10 space-y-3">
          <div className="h-9 w-72 bg-white/60 rounded-lg animate-pulse" />
          <div className="h-5 w-96 bg-white/40 rounded-lg animate-pulse" />
        </div>

        {/* Stat cards placeholder */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-white/60 rounded-2xl animate-pulse" />
          ))}
        </div>

        {/* Chart placeholder */}
        <div className="mt-12 h-64 bg-white/60 rounded-2xl animate-pulse" />
      </main>
    </div>
  );
}
