import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'
import { z } from 'zod'

const anuncioSchema = z.object({
  titulo: z.string().min(1, 'Título é obrigatório'),
  descricao: z.string().min(1, 'Descrição é obrigatória'),
  cidade: z.string().min(1, 'Cidade é obrigatória'),
  destaque: z.boolean().default(false),
  ativo: z.boolean().default(true),
  estrelas: z.number().int().min(0).max(5).default(0)
})

async function getAdminFromSession() {
  const cookieStore = await cookies()
  const sessionId = cookieStore.get('admin-session')?.value

  if (!sessionId) {
    return null
  }

  const admin = await db.admin.findUnique({
    where: { id: sessionId }
  })

  return admin
}

export async function GET(request: NextRequest) {
  try {
    const admin = await getAdminFromSession()
    if (!admin) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const cidade = searchParams.get('cidade')
    const ativo = searchParams.get('ativo')

    const skip = (page - 1) * limit

    const where: any = {}
    if (cidade) where.cidade = cidade
    if (ativo !== null) where.ativo = ativo === 'true'

    const [anuncios, total] = await Promise.all([
      db.anuncio.findMany({
        where,
        orderBy: [
          { destaque: 'desc' },
          { createdAt: 'desc' }
        ],
        skip,
        take: limit
      }),
      db.anuncio.count({ where })
    ])

    return NextResponse.json({
      success: true,
      data: anuncios,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Get anuncios error:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await getAdminFromSession()
    if (!admin) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = anuncioSchema.parse(body)

    const anuncio = await db.anuncio.create({
      data: validatedData
    })

    return NextResponse.json({
      success: true,
      data: anuncio
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.issues },
        { status: 400 }
      )
    }

    console.error('Create anuncio error:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}