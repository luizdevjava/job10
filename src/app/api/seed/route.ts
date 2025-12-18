import { NextRequest, NextResponse } from 'next/server'
import * as bcrypt from 'bcryptjs'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    // Criar admin padrão se não existir
    const existingAdmin = await db.admin.findFirst()
    
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10)
      
      await db.admin.create({
        data: {
          email: 'admin@exemplo.com',
          password: hashedPassword
        }
      })
    }

    // Criar cidades padrão se não existirem
    const existingCidades = await db.cidade.count()
    
    if (existingCidades === 0) {
      const cidades = [
        'São Paulo',
        'Rio de Janeiro',
        'Belo Horizonte',
        'Brasília',
        'Salvador',
        'Fortaleza',
        'Recife',
        'Porto Alegre',
        'Curitiba',
        'Campinas'
      ]

      await db.cidade.createMany({
        data: cidades.map(nome => ({ nome }))
      })
    }

    // Criar alguns anúncios de exemplo se não existirem
    const existingAnuncios = await db.anuncio.count()
    
    if (existingAnuncios === 0) {
      const cidades = await db.cidade.findMany()
      
      if (cidades.length > 0) {
        await db.anuncio.createMany({
          data: [
            {
              titulo: 'Apartamento em São Paulo',
              descricao: 'Excelente apartamento com 2 quartos, sala, cozinha e banheiro. Próximo ao metrô.',
              cidade: cidades[0].nome,
              destaque: true,
              ativo: true,
              estrelas: 5
            },
            {
              titulo: 'Casa em Rio de Janeiro',
              descricao: 'Casa com 3 quartos, quintal, garagem para 2 carros. Bairro tranquilo.',
              cidade: cidades[1]?.nome || 'Rio de Janeiro',
              destaque: false,
              ativo: true,
              estrelas: 4
            },
            {
              titulo: 'Kitnet em Belo Horizonte',
              descricao: 'Kitnet mobiliada, ideal para estudantes. Próxima à UFMG.',
              cidade: cidades[2]?.nome || 'Belo Horizonte',
              destaque: false,
              ativo: true,
              estrelas: 3
            }
          ]
        })
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Banco de dados inicializado com sucesso!'
    })
  } catch (error) {
    console.error('Seed error:', error)
    return NextResponse.json(
      { error: 'Erro ao inicializar banco de dados' },
      { status: 500 }
    )
  }
}