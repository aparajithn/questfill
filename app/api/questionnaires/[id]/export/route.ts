import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import * as XLSX from 'xlsx'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const format = searchParams.get('format') || 'xlsx'
    
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: questionnaire, error: qError } = await supabase
      .from('questionnaires')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (qError || !questionnaire) {
      return NextResponse.json({ error: 'Questionnaire not found' }, { status: 404 })
    }

    const { data: items, error: itemsError } = await supabase
      .from('questionnaire_items')
      .select('*')
      .eq('questionnaire_id', id)
      .order('order_index', { ascending: true })

    if (itemsError) {
      return NextResponse.json({ error: itemsError.message }, { status: 500 })
    }

    if (format === 'xlsx') {
      // Export as Excel
      const worksheetData = [
        ['Question', 'Answer'],
        ...items.map(item => [
          item.question_text,
          item.user_answer || item.ai_answer || ''
        ])
      ]

      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData)
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Questionnaire')

      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })

      return new NextResponse(buffer, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="${questionnaire.title}.xlsx"`
        }
      })
    } else if (format === 'txt') {
      // Export as plain text
      let text = `${questionnaire.title}\n`
      if (questionnaire.client_name) {
        text += `Client: ${questionnaire.client_name}\n`
      }
      text += `\n${'='.repeat(60)}\n\n`

      items.forEach((item, idx) => {
        text += `${idx + 1}. ${item.question_text}\n\n`
        text += `Answer: ${item.user_answer || item.ai_answer || 'No answer provided'}\n\n`
        text += `${'-'.repeat(60)}\n\n`
      })

      return new NextResponse(text, {
        headers: {
          'Content-Type': 'text/plain',
          'Content-Disposition': `attachment; filename="${questionnaire.title}.txt"`
        }
      })
    } else {
      return NextResponse.json({ error: 'Unsupported format' }, { status: 400 })
    }
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Export failed' },
      { status: 500 }
    )
  }
}
