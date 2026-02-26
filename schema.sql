-- QuestFill Database Schema

-- Knowledge Base Documents
CREATE TABLE IF NOT EXISTS knowledge_base_docs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_url TEXT NOT NULL,
  extracted_text TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Knowledge Facts (extracted from documents)
CREATE TABLE IF NOT EXISTS knowledge_facts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  fact TEXT NOT NULL,
  source_doc_id UUID REFERENCES knowledge_base_docs(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Questionnaires
CREATE TABLE IF NOT EXISTS questionnaires (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  client_name TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  file_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Questionnaire Items (individual questions and answers)
CREATE TABLE IF NOT EXISTS questionnaire_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  questionnaire_id UUID NOT NULL REFERENCES questionnaires(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  ai_answer TEXT,
  user_answer TEXT,
  confidence_score NUMERIC,
  matched_fact_ids UUID[],
  order_index INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE knowledge_base_docs ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_facts ENABLE ROW LEVEL SECURITY;
ALTER TABLE questionnaires ENABLE ROW LEVEL SECURITY;
ALTER TABLE questionnaire_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS "Users see own docs" ON knowledge_base_docs;
CREATE POLICY "Users see own docs" ON knowledge_base_docs FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users see own facts" ON knowledge_facts;
CREATE POLICY "Users see own facts" ON knowledge_facts FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users see own questionnaires" ON questionnaires;
CREATE POLICY "Users see own questionnaires" ON questionnaires FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users see own items" ON questionnaire_items;
CREATE POLICY "Users see own items" ON questionnaire_items FOR ALL USING (
  EXISTS (
    SELECT 1 FROM questionnaires WHERE id = questionnaire_id AND user_id = auth.uid()
  )
);

-- Storage bucket for uploaded files
INSERT INTO storage.buckets (id, name, public) VALUES ('questfill-files', 'questfill-files', false) ON CONFLICT DO NOTHING;

-- Storage policy
DROP POLICY IF EXISTS "Users can upload their own files" ON storage.objects;
CREATE POLICY "Users can upload their own files"
ON storage.objects FOR ALL USING (
  bucket_id = 'questfill-files' AND auth.uid()::text = (storage.foldername(name))[1]
);
