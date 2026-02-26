import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { extractQuestionsFromExcel } from '@/lib/parsers/excel'
import { extractTextFromWord } from '@/lib/parsers/word'
import { extractTextFromPDF } from '@/lib/parsers/pdf'
import { generateAnswer } from '@/lib/ai/generate-answer'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const title = formData.get('title') as string
    const clientName = formData.get('clientName') as string
    const manualQuestions = formData.get('questions') as string | null

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }

    // Create questionnaire
    const { data: questionnaire, error: qError } = await supabase
      .from('questionnaires')
      .insert({
        user_id: user.id,
        title,
        client_name: clientName || null,
        status: 'draft'
      })
      .select()
      .single()

    if (qError) {
      return NextResponse.json({ error: qError.message }, { status: 500 })
    }

    // Parse questions
    let questions: string[] = []

    if (file) {
      const arrayBuffer = await file.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      const fileType = file.type.toLowerCase()

      if (fileType.includes('excel') || fileType.includes('spreadsheet') || file.name.endsWith('.xlsx')) {
        const rows = extractQuestionsFromExcel(buffer)
        questions = rows.map(r => r.question)
      } else if (fileType.includes('pdf')) {
        const text = await extractTextFromPDF(buffer)
        // Split by newlines and filter out short lines
        questions = text.split('\n').filter(line => line.trim().length > 10)
      } else if (fileType.includes('word') || file.name.endsWith('.docx')) {
        const text = await extractTextFromWord(buffer)
        questions = text.split('\n').filter(line => line.trim().length > 10)
      } else {
        const text = buffer.toString('utf-8')
        questions = text.split('\n').filter(line => line.trim().length > 10)
      }
    } else if (manualQuestions) {
      questions = manualQuestions.split('\n').filter(q => q.trim().length > 0)
    }

    if (questions.length === 0) {
      return NextResponse.json({ error: 'No questions found' }, { status: 400 })
    }

    // Get user's knowledge base
    const { data: facts } = await supabase
      .from('knowledge_facts')
      .select('*')
      .eq('user_id', user.id)

    const knowledgeFacts = facts || []

    // Generate AI answers for each question
    const items = []
    for (let i = 0; i < questions.length; i++) {
      const question = questions[i].trim()
      if (!question) continue

      const answer = await generateAnswer(question, knowledgeFacts)

      items.push({
        questionnaire_id: questionnaire.id,
        question_text: question,
        ai_answer: answer.answer,
        confidence_score: answer.confidence,
        matched_fact_ids: answer.matched_fact_ids,
        order_index: i
      })
    }

    // Insert questionnaire items
    if (items.length > 0) {
      const { error: itemsError } = await supabase
        .from('questionnaire_items')
        .insert(items)

      if (itemsError) {
        console.error('Items insert error:', itemsError)
        return NextResponse.json({ error: 'Failed to create questionnaire items' }, { status: 500 })
      }
    }

    return NextResponse.json({
      success: true,
      questionnaire,
      itemsCreated: items.length
    })
  } catch (error) {
    console.error('Create questionnaire error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create questionnaire' },
      { status: 500 }
    )
  }
}
