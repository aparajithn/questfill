import { openai } from '../openai'
import { KnowledgeFact } from '@/types'

export interface GeneratedAnswer {
  answer: string
  confidence: number
  matched_fact_ids: string[]
}

export async function generateAnswer(
  question: string,
  facts: KnowledgeFact[]
): Promise<GeneratedAnswer> {
  try {
    const factsContext = facts.map((f, i) => 
      `[${i}] Category: ${f.category} | Fact: ${f.fact} | ID: ${f.id}`
    ).join('\n')

    const prompt = `You are answering a security questionnaire on behalf of a company.

Question: ${question}

Available knowledge about this company:
${factsContext}

Task:
1. Identify which facts are most relevant to this question
2. Generate a clear, professional answer (2-4 sentences max)
3. Output JSON in this exact format:

{
  "answer": "Your professional answer here",
  "confidence": 0.85,
  "matched_fact_ids": ["fact-id-1", "fact-id-2"]
}

Confidence scale:
- 0.9-1.0: Very confident, direct match
- 0.7-0.9: Confident, good match
- 0.5-0.7: Moderate, partial match
- 0.0-0.5: Low confidence, weak or no match

If no relevant facts exist, output: { "answer": "Information not available in knowledge base. Please add relevant security documentation.", "confidence": 0.0, "matched_fact_ids": [] }`

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You generate accurate security questionnaire answers based on provided facts.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.2,
      response_format: { type: 'json_object' }
    })

    const content = response.choices[0]?.message?.content
    if (!content) {
      throw new Error('No response from OpenAI')
    }

    const result = JSON.parse(content) as GeneratedAnswer

    // Validate response
    if (!result.answer || typeof result.confidence !== 'number') {
      throw new Error('Invalid response format from OpenAI')
    }

    return result
  } catch (error) {
    console.error('Answer generation error:', error)
    return {
      answer: 'Unable to generate answer. Please try again.',
      confidence: 0,
      matched_fact_ids: []
    }
  }
}
