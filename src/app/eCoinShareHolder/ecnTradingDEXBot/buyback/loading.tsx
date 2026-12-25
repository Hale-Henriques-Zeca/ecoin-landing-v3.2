export default function BuyBackLoading() {
  return (
    <div className="min-h-screen bg-[#07090E] text-white pt-20 pb-28 px-4 sm:px-6 flex flex-col items-center relative overflow-hidden">
      <div className="absolute -top-24 -left-20 w-80 h-80 bg-[#00FF9C]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-20 w-72 h-72 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-2xl space-y-6 animate-pulse">
        {/* Cabeçalho */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00FF9C]" />
            <div className="h-3 w-48 rounded bg-gray-800" />
          </div>
          <div className="h-8 w-64 rounded-xl bg-gray-800" />
          <div className="h-4 w-full max-w-md rounded bg-gray-800/70" />
        </div>

        {/* Overview Card */}
        <div className="bg-[#12181F] border border-[#D4AF37]/20 rounded-2xl p-4 space-y-4">
          <div className="flex justify-between items-center">
            <div className="h-3 w-40 rounded bg-gray-800" />
            <div className="h-5 w-28 rounded-full bg-[#00FF9C]/15" />
          </div>
          <div className="h-8 w-52 rounded-lg bg-gray-800" />
          <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-gray-800/80">
            <div className="h-16 rounded-xl bg-gray-800/70" />
            <div className="h-16 rounded-xl bg-gray-800/70" />
          </div>
        </div>

        {/* Bot Status */}
        <div className="bg-[#12181F] border border-gray-800 rounded-2xl p-4 space-y-3">
          <div className="h-3 w-44 rounded bg-gray-800" />
          <div className="h-14 rounded-xl bg-gray-800/70" />
          <div className="h-14 rounded-xl bg-gray-800/70" />
        </div>

        {/* Performance */}
        <div className="bg-[#12181F] border border-gray-800 rounded-2xl p-4 space-y-3">
          <div className="h-3 w-48 rounded bg-gray-800" />
          <div className="grid grid-cols-3 gap-2">
            <div className="h-14 rounded-xl bg-gray-800/70" />
            <div className="h-14 rounded-xl bg-gray-800/70" />
            <div className="h-14 rounded-xl bg-gray-800/70" />
          </div>
        </div>

        {/* History */}
        <div className="bg-[#12181F] border border-gray-800 rounded-2xl p-4 space-y-2.5">
          <div className="h-3 w-52 rounded bg-gray-800" />
          <div className="h-12 rounded-xl bg-gray-800/70" />
          <div className="h-12 rounded-xl bg-gray-800/70" />
          <div className="h-12 rounded-xl bg-gray-800/70" />
        </div>
      </div>
    </div>
  );
}