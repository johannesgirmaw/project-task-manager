export default function TasksLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div
          className="h-8 w-8 animate-spin rounded-full border-2 border-brand-purple border-t-transparent"
          aria-hidden
        />
        <p className="text-sm font-medium text-text-secondary">
          Loading workspace…
        </p>
      </div>
    </div>
  );
}

