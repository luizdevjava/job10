import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'
import { z } from 'zod'

const anuncioUpdateSchema = z.object({
  titulo: z.string().min(1, 'Título é obrigatório').optional(),
  descricao: z.string().min(1, 'Descrição é obrigatória').optional(),
  cidade: z.string().min(1, 'Cidade é obrigatória').optional(),
  destaque: z.boolean().optional(),
  ativo: z.boolean().optional(),
  estrelas: z.number().int().min(0).max(5).optional()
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

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const admin = await getAdminFromSession()
    if (!admin) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = anuncioUpdateSchema.parse(body)

    const anuncio = await db.anuncio.update({
      where: { id },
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

    console.error('Update anuncio error:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const admin = await getAdminFromSession()
    if (!admin) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      )
    }

    await db.anuncio.delete({
      where: { id }
    })

    return NextResponse.json({
      success: true,
      message: 'Anúncio excluído com sucesso'
    })
  } catch (error) {
    console.error('Delete anuncio error:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}