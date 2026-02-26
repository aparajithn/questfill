import { openai } from '../openai'

export interface ExtractedFact {
  category: string
  fact: string
}

const CATEGORIES = [
  'encryption',
  'access_control',
  'authentication',
  'logging',
  'backup',
  'incident_response',
  'compliance',
  'network_security',
  'data_retention',
  'third_party',
  'physical_security',
  'other'
]

export async function extractKnowledgeFromText(text: string): Promise<ExtractedFact[]> {
  try {
    const prompt = `You are a security expert. Extract all security-related facts from the following document.
For each fact, output JSON in this exact format: { "category": "encryption", "fact": "Uses AES-256 for data at rest" }

Categories: ${CATEGORIES.join(', ')}

Output ONLY a JSON array of facts. No other text.

Document:
${text.slice(0, 50000)}` // Limit to ~50k chars to avoid token limits

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You extract security facts from documents and return them as JSON arrays.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' }
    })

    const content = response.choices[0]?.message?.content
    if (!content) {
      throw new Error('No response from OpenAI')
    }

    // Parse the JSON response
    const parsed = JSON.parse(content)
    
    // Handle different response formats
    let facts: ExtractedFact[] = []
    if (Array.isArray(parsed)) {
      facts = parsed
    } else if (parsed.facts && Array.isArray(parsed.facts)) {
      facts = parsed.facts
    } else if (parsed.data && Array.isArray(parsed.data)) {
      facts = parsed.data
    } else {
      // If response is object with keys, try to extract facts
      facts = Object.values(parsed).filter(
        (item: any) => item && typeof item === 'object' && item.fact
      ) as ExtractedFact[]
    }

    return facts.filter(f => f.category && f.fact)
  } catch (error) {
    console.error('Knowledge extraction error:', error)
    throw new Error('Failed to extract knowledge from document')
  }
}
