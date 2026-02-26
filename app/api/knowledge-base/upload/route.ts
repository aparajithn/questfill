import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { extractTextFromPDF } from '@/lib/parsers/pdf'
import { extractTextFromWord } from '@/lib/parsers/word'
import { extractKnowledgeFromText } from '@/lib/ai/extract-knowledge'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Check auth
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Read file buffer
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Extract text based on file type
    let extractedText = ''
    const fileType = file.type.toLowerCase()
    
    if (fileType.includes('pdf')) {
      extractedText = await extractTextFromPDF(buffer)
    } else if (fileType.includes('word') || fileType.includes('document') || file.name.endsWith('.docx')) {
      extractedText = await extractTextFromWord(buffer)
    } else if (fileType.includes('text') || file.name.endsWith('.txt')) {
      extractedText = buffer.toString('utf-8')
    } else {
      return NextResponse.json({ error: 'Unsupported file type' }, { status: 400 })
    }

    // Upload file to Supabase Storage
    const filePath = `${user.id}/${Date.now()}-${file.name}`
    const { error: uploadError } = await supabase.storage
      .from('questfill-files')
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: false
      })

    if (uploadError) {
      console.error('Storage upload error:', uploadError)
      return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 })
    }

    const { data: { publicUrl } } = supabase.storage
      .from('questfill-files')
      .getPublicUrl(filePath)

    // Save document metadata
    const { data: doc, error: docError } = await supabase
      .from('knowledge_base_docs')
      .insert({
        user_id: user.id,
        file_name: file.name,
        file_type: file.type,
        file_url: publicUrl,
        extracted_text: extractedText
      })
      .select()
      .single()

    if (docError) {
      console.error('Doc insert error:', docError)
      return NextResponse.json({ error: 'Failed to save document' }, { status: 500 })
    }

    // Extract knowledge facts using AI
    const facts = await extractKnowledgeFromText(extractedText)

    // Save facts to database
    const factsToInsert = facts.map(f => ({
      user_id: user.id,
      category: f.category,
      fact: f.fact,
      source_doc_id: doc.id
    }))

    if (factsToInsert.length > 0) {
      const { error: factsError } = await supabase
        .from('knowledge_facts')
        .insert(factsToInsert)

      if (factsError) {
        console.error('Facts insert error:', factsError)
      }
    }

    return NextResponse.json({
      success: true,
      document: doc,
      factsExtracted: factsToInsert.length
    })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Upload failed' },
      { status: 500 }
    )
  }
}
