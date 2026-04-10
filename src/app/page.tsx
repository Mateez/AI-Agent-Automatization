export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <div className="max-w-md text-center">
        <h1 className="mb-4 text-3xl font-bold">Stroller Shop Backend</h1>
        <p className="mb-6 text-gray-600">
          Order processing API is running. Submit orders via{" "}
          <code className="rounded bg-gray-200 px-2 py-1 text-sm">
            POST /api/orders
          </code>
        </p>
        <a
          href="/order"
          className="inline-block rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 transition"
        >
          Demo Order Form
        </a>
      </div>
    </main>
  );
}
