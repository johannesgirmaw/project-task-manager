export default function RootLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-page-bg">
      <div
        className="h-10 w-10 animate-spin rounded-full border-2 border-brand-green border-t-transparent"
        aria-hidden
      />
      <span className="sr-only">Loading application…</span>
    </main>
  );
}

