export default function ShopLoading() {
  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 animate-pulse space-y-6 max-w-7xl mx-auto">
      <div className="h-14 bg-gray-100 rounded-xl" />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3 p-3 rounded-xl border border-gray-100">
            <div className="aspect-[3/4] bg-gray-200 rounded-lg" />
            <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto" />
            <div className="h-9 bg-gray-200 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}
