export default function ProductDetailLoading() {
  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 animate-pulse max-w-7xl mx-auto space-y-6">
      <div className="h-12 bg-gray-100 rounded-xl" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 aspect-[3/4] bg-gray-200 rounded-2xl" />
        <div className="lg:col-span-6 space-y-4">
          <div className="h-8 bg-gray-200 rounded w-3/4" />
          <div className="h-7 bg-gray-200 rounded w-1/3" />
          <div className="h-24 bg-gray-100 rounded-xl" />
          <div className="h-11 bg-gray-200 rounded-lg" />
          <div className="h-11 bg-gray-300 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
