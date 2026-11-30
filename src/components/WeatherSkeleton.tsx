export function WeatherSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading weather forecast">
      {/* Current Weather Hero Skeleton */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 animate-pulse">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
          <div className="space-y-4">
            <div className="h-3.5 w-64 bg-slate-200 rounded" />
            <div className="h-9 w-72 bg-slate-200 rounded" />
            <div className="flex items-center gap-5 pt-2">
              <div className="h-14 w-28 bg-slate-200 rounded" />
              <div className="h-10 w-44 bg-slate-200 rounded" />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 lg:w-1/2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <div className="h-3 w-16 bg-slate-200 rounded" />
                <div className="h-6 w-20 bg-slate-200 rounded" />
                <div className="h-3 w-24 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Temperature Trend Skeleton */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 animate-pulse">
        <div className="flex justify-between items-center pb-5 border-b border-slate-100">
          <div className="space-y-2">
            <div className="h-5 w-48 bg-slate-200 rounded" />
            <div className="h-4 w-72 bg-slate-100 rounded" />
          </div>
          <div className="h-4 w-40 bg-slate-200 rounded" />
        </div>
        <div className="mt-6 h-56 w-full bg-slate-100 rounded-lg" />
      </div>

      {/* 7-Day Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3 animate-pulse">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
            <div className="flex justify-between">
              <div className="h-4 w-12 bg-slate-200 rounded" />
              <div className="h-3 w-12 bg-slate-100 rounded" />
            </div>
            <div className="h-8 w-24 bg-slate-200 rounded" />
            <div className="h-5 w-20 bg-slate-200 rounded" />
            <div className="h-2 w-full bg-slate-100 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
