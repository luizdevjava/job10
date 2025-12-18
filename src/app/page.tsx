import { AnunciosList } from '@/components/AnunciosList'

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">Anúncios</h1>
            <a 
              href="/admin/login" 
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Área Admin
            </a>
          </div>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnunciosList />
      </main>
    </div>
  )
}