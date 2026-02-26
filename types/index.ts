export interface KnowledgeBaseDoc {
  id: string
  user_id: string
  file_name: string
  file_type: string
  file_url: string
  extracted_text: string | null
  created_at: string
  updated_at: string
}

export interface KnowledgeFact {
  id: string
  user_id: string
  category: string
  fact: string
  source_doc_id: string | null
  created_at: string
}

export interface Questionnaire {
  id: string
  user_id: string
  title: string
  client_name: string | null
  status: 'draft' | 'in_review' | 'completed'
  file_url: string | null
  created_at: string
  completed_at: string | null
  updated_at: string
}

export interface QuestionnaireItem {
  id: string
  questionnaire_id: string
  question_text: string
  ai_answer: string | null
  user_answer: string | null
  confidence_score: number | null
  matched_fact_ids: string[] | null
  order_index: number
  created_at: string
  updated_at: string
}
