export default function Loading() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-white">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-line border-t-brand" aria-label="Loading" />
    </div>
  );
}
