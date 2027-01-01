export default function AccountLoading() {
  return (
    <div className="min-h-screen bg-[#f7faf8] p-4 sm:p-6 animate-pulse space-y-5">
      <div className="h-14 bg-white rounded-2xl max-w-7xl mx-auto border border-gray-100" />
      <div className="max-w-7xl mx-auto h-32 rounded-2xl bg-[#023F2F]/15" />
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-3 h-56 rounded-2xl bg-white border border-gray-100" />
        <div className="lg:col-span-9 h-72 rounded-2xl bg-white border border-gray-100" />
      </div>
    </div>
  );
}
