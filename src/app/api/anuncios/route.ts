import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const cidade = searchParams.get('cidade')

    const skip = (page - 1) * limit

    const where: any = {
      ativo: true
    }
    if (cidade) where.cidade = cidade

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
    console.error('Get public anuncios error:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}