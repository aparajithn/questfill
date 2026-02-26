import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: docs, error } = await supabase
      .from('knowledge_base_docs')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const { data: facts, error: factsError } = await supabase
      .from('knowledge_facts')
      .select('*')
      .eq('user_id', user.id)

    if (factsError) {
      return NextResponse.json({ error: factsError.message }, { status: 500 })
    }

    return NextResponse.json({ docs, facts })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch knowledge base' },
      { status: 500 }
    )
  }
}
