'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Loader2, Star, Search, MapPin } from 'lucide-react'

interface Anuncio {
  id: string
  titulo: string
  descricao: string
  cidade: string
  destaque: boolean
  ativo: boolean
  estrelas: number
  createdAt: string
}

interface Cidade {
  id: string
  nome: string
}

export function AnunciosList() {
  const [anuncios, setAnuncios] = useState<Anuncio[]>([])
  const [cidades, setCidades] = useState<Cidade[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filtroCidade, setFiltroCidade] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchAnuncios()
    fetchCidades()
  }, [searchTerm, filtroCidade, currentPage])

  const fetchAnuncios = async () => {
    try {
      const params = new URLSearchParams()
      if (searchTerm) params.append('search', searchTerm)
      if (filtroCidade) params.append('cidade', filtroCidade)
      params.append('page', currentPage.toString())
      params.append('limit', '12')

      const response = await fetch(`/api/anuncios?${params}`)
      const data = await response.json()

      if (response.ok && data.success) {
        setAnuncios(data.data)
        setTotalPages(data.pagination.pages)
      }
    } catch (err) {
      console.error('Erro ao carregar anúncios:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchCidades = async () => {
    try {
      const response = await fetch('/api/cidades')
      const data = await response.json()

      if (response.ok && data.success) {
        setCidades(data.data)
      }
    } catch (err) {
      console.error('Erro ao carregar cidades:', err)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle>Filtrar Anúncios</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Buscar anúncios..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Select 
                value={filtroCidade} 
                onValueChange={(value) => {
                  setFiltroCidade(value)
                  setCurrentPage(1)
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Todas as cidades" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todas as cidades</SelectItem>
                  {cidades.map((cidade) => (
                    <SelectItem key={cidade.id} value={cidade.nome}>
                      {cidade.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Anúncios */}
      {anuncios.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-gray-500">Nenhum anúncio encontrado.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {anuncios.map((anuncio) => (
            <Card key={anuncio.id} className="relative hover:shadow-lg transition-shadow">
              {anuncio.destaque && (
                <div className="absolute top-2 right-2 z-10">
                  <Badge variant="default" className="bg-yellow-500 hover:bg-yellow-600">
                    Destaque
                  </Badge>
                </div>
              )}
              
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg line-clamp-2">
                    {anuncio.titulo}
                  </CardTitle>
                </div>
                <div className="flex items-center text-sm text-gray-500 space-x-4">
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-1" />
                    {anuncio.cidade}
                  </div>
                  <div>{formatDate(anuncio.createdAt)}</div>
                </div>
              </CardHeader>
              
              <CardContent>
                <CardDescription className="line-clamp-3 mb-4">
                  {anuncio.descricao}
                </CardDescription>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < anuncio.estrelas
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-sm text-gray-600">
                      ({anuncio.estrelas})
                    </span>
                  </div>
                  
                  <Badge variant={anuncio.ativo ? "default" : "secondary"}>
                    {anuncio.ativo ? 'Disponível' : 'Indisponível'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Paginação */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center space-x-2 pt-6">
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            Anterior
          </Button>
          
          <span className="text-sm text-gray-600">
            Página {currentPage} de {totalPages}
          </span>
          
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            Próxima
          </Button>
        </div>
      )}
    </div>
  )
}