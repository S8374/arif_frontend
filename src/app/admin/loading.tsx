export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-[#f5f7f6] p-4 sm:p-6 animate-pulse space-y-5">
      <div className="h-14 bg-[#023F2F]/90 rounded-2xl max-w-7xl mx-auto" />
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 bg-white rounded-2xl border border-gray-100" />
        ))}
      </div>
      <div className="max-w-7xl mx-auto h-96 bg-white rounded-2xl border border-gray-100" />
    </div>
  );
}
