export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50">
      <div className="text-center px-4">
        <h1 className="text-5xl font-bold text-orange-600 mb-4">
          BurjoSmart
        </h1>
        <p className="text-xl text-gray-700 mb-8">
          Sistem Informasi Manajemen Burjo Raya
        </p>
        <div className="flex gap-4 justify-center">
          <a
            href="/admin"
            className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
          >
            Admin Panel
          </a>
          <a
            href="/kitchen"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Kitchen Display
          </a>
          <a
            href="/cashier"
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Cashier
          </a>
        </div>
        <div className="mt-12 p-6 bg-white rounded-lg shadow-lg max-w-md mx-auto">
          <p className="text-sm text-gray-600">
            Untuk order, scan QR code yang tersedia di meja Anda
          </p>
        </div>
      </div>
    </div>
  );
}
