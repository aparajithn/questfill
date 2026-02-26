import * as XLSX from 'xlsx'

export interface QuestionRow {
  question: string
  answer?: string
}

export function extractQuestionsFromExcel(buffer: Buffer): QuestionRow[] {
  try {
    const workbook = XLSX.read(buffer, { type: 'buffer' })
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as string[][]

    const questions: QuestionRow[] = []
    
    // Try to find question column (look for common headers)
    const headers = data[0]?.map(h => String(h).toLowerCase()) || []
    const questionColIndex = headers.findIndex(h => 
      h.includes('question') || h.includes('item') || h.includes('requirement')
    )
    const answerColIndex = headers.findIndex(h => 
      h.includes('answer') || h.includes('response')
    )

    // If no headers found, assume first column is questions
    const qCol = questionColIndex >= 0 ? questionColIndex : 0
    const aCol = answerColIndex >= 0 ? answerColIndex : 1

    for (let i = 1; i < data.length; i++) {
      const row = data[i]
      if (row && row[qCol]) {
        const question = String(row[qCol]).trim()
        if (question && question.length > 5) {
          questions.push({
            question,
            answer: row[aCol] ? String(row[aCol]).trim() : undefined
          })
        }
      }
    }

    return questions
  } catch (error) {
    console.error('Excel parsing error:', error)
    throw new Error('Failed to parse Excel file')
  }
}
