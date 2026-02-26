'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import type { Questionnaire, QuestionnaireItem } from '@/types'

export default function QuestionnairePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [questionnaire, setQuestionnaire] = useState<Questionnaire | null>(null)
  const [items, setItems] = useState<QuestionnaireItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const router = useRouter()

  useEffect(() => {
    fetchQuestionnaire()
  }, [id])

  async function fetchQuestionnaire() {
    try {
      const response = await fetch(`/api/questionnaires/${id}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load questionnaire')
      }

      setQuestionnaire(data.questionnaire)
      setItems(data.items || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load questionnaire')
    } finally {
      setLoading(false)
    }
  }

  function updateAnswer(itemId: string, answer: string) {
    setItems(items.map(item => 
      item.id === itemId ? { ...item, user_answer: answer } : item
    ))
  }

  async function handleSave() {
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`/api/questionnaires/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(item => ({
            id: item.id,
            user_answer: item.user_answer
          }))
        })
      })

      if (!response.ok) {
        throw new Error('Failed to save changes')
      }

      setSuccess('Changes saved successfully!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  async function handleComplete() {
    setSaving(true)
    setError('')

    try {
      const response = await fetch(`/api/questionnaires/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'completed',
          items: items.map(item => ({
            id: item.id,
            user_answer: item.user_answer
          }))
        })
      })

      if (!response.ok) {
        throw new Error('Failed to complete questionnaire')
      }

      router.push('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete')
      setSaving(false)
    }
  }

  async function handleExport(format: string) {
    window.open(`/api/questionnaires/${id}/export?format=${format}`, '_blank')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <p className="text-neutral-600">Loading questionnaire...</p>
      </div>
    )
  }

  if (error && !questionnaire) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Error</CardTitle>
          </CardHeader>
          <CardContent>
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
            <Link href="/dashboard">
              <Button className="mt-4">Back to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b bg-white sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="text-2xl font-bold">QuestFill</Link>
          <div className="flex gap-4 items-center">
            <Button onClick={handleSave} disabled={saving} variant="outline">
              {saving ? 'Saving...' : 'Save Progress'}
            </Button>
            <Button onClick={() => handleExport('xlsx')} variant="outline">
              Export Excel
            </Button>
            <Button onClick={() => handleExport('txt')} variant="outline">
              Export Text
            </Button>
            <Button onClick={handleComplete} disabled={saving}>
              Mark Complete
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        {success && (
          <Alert className="mb-4 border-green-500 bg-green-50">
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card className="mb-6">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>{questionnaire?.title}</CardTitle>
                {questionnaire?.client_name && (
                  <CardDescription>Client: {questionnaire.client_name}</CardDescription>
                )}
              </div>
              <Badge>{questionnaire?.status}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-neutral-600">
              {items.length} question{items.length !== 1 ? 's' : ''} • 
              Created {questionnaire && new Date(questionnaire.created_at).toLocaleDateString()}
            </p>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {items.map((item, index) => (
            <Card key={item.id}>
              <CardHeader>
                <div className="flex justify-between items-start gap-4">
                  <CardTitle className="text-lg font-medium">
                    {index + 1}. {item.question_text}
                  </CardTitle>
                  {item.confidence_score !== null && (
                    <Badge variant={
                      item.confidence_score >= 0.8 ? 'default' :
                      item.confidence_score >= 0.5 ? 'secondary' :
                      'outline'
                    }>
                      {Math.round(item.confidence_score * 100)}% confident
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {item.ai_answer && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm font-semibold text-blue-900 mb-2">
                      AI-Generated Answer:
                    </p>
                    <p className="text-sm text-blue-800">{item.ai_answer}</p>
                  </div>
                )}
                <div>
                  <label className="text-sm font-semibold mb-2 block">
                    Your Answer:
                  </label>
                  <Textarea
                    value={item.user_answer || item.ai_answer || ''}
                    onChange={(e) => updateAnswer(item.id, e.target.value)}
                    rows={4}
                    placeholder="Edit or confirm the AI-generated answer..."
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-8 flex gap-4 justify-center">
          <Button onClick={handleSave} disabled={saving} size="lg">
            {saving ? 'Saving...' : 'Save All Changes'}
          </Button>
          <Button onClick={handleComplete} disabled={saving} size="lg">
            Mark as Complete
          </Button>
        </div>
      </main>
    </div>
  )
}
