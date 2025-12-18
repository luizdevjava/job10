import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { z } from 'zod'
import { cookies } from 'next/headers'

const cidadeSchema = z.object({
  nome: z.string().min(1, 'Nome da cidade é obrigatório')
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
    const cidades = await db.cidade.findMany({
      orderBy: { nome: 'asc' }
    })

    return NextResponse.json({
      success: true,
      data: cidades
    })
  } catch (error) {
    console.error('Get cidades error:', error)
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
    const validatedData = cidadeSchema.parse(body)

    const cidade = await db.cidade.create({
      data: validatedData
    })

    return NextResponse.json({
      success: true,
      data: cidade
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.issues },
        { status: 400 }
      )
    }

    console.error('Create cidade error:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}