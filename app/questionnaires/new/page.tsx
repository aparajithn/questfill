'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'

export default function NewQuestionnairePage() {
  const [title, setTitle] = useState('')
  const [clientName, setClientName] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [manualQuestions, setManualQuestions] = useState('')
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    
    if (!title) {
      setError('Title is required')
      return
    }

    if (!file && !manualQuestions) {
      setError('Please upload a questionnaire file or enter questions manually')
      return
    }

    setError('')
    setLoading(true)
    setProgress(20)

    try {
      const formData = new FormData()
      formData.append('title', title)
      if (clientName) formData.append('clientName', clientName)
      if (file) formData.append('file', file)
      if (manualQuestions) formData.append('questions', manualQuestions)

      setProgress(40)

      const response = await fetch('/api/questionnaires/create', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create questionnaire')
      }

      setProgress(100)
      
      // Redirect to the questionnaire detail page
      router.push(`/questionnaires/${data.questionnaire.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create questionnaire')
      setProgress(0)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="text-2xl font-bold">QuestFill</Link>
          <Link href="/dashboard">
            <Button variant="ghost">← Back to Dashboard</Button>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <h1 className="text-3xl font-bold mb-8">Create New Questionnaire</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {loading && (
            <div>
              <p className="text-sm text-neutral-600 mb-2">
                Creating questionnaire and generating AI answers...
              </p>
              <Progress value={progress} />
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Questionnaire Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Acme Corp Security Assessment"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="clientName">Client Name (Optional)</Label>
                <Input
                  id="clientName"
                  placeholder="e.g., Acme Corporation"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  disabled={loading}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Upload Questionnaire</CardTitle>
              <CardDescription>
                Upload a questionnaire file or paste questions below
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="file">Upload File</Label>
                <Input
                  id="file"
                  type="file"
                  accept=".xlsx,.xls,.docx,.pdf,.txt"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  disabled={loading}
                />
                <p className="text-sm text-neutral-500">
                  Supported: Excel (.xlsx), Word (.docx), PDF, Text
                </p>
              </div>

              <div className="text-center text-neutral-500 font-semibold">OR</div>

              <div className="space-y-2">
                <Label htmlFor="questions">Paste Questions</Label>
                <Textarea
                  id="questions"
                  placeholder="Paste one question per line&#10;What is your data encryption standard?&#10;Describe your access control policies..."
                  rows={10}
                  value={manualQuestions}
                  onChange={(e) => setManualQuestions(e.target.value)}
                  disabled={loading}
                />
                <p className="text-sm text-neutral-500">
                  Enter one question per line
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button type="submit" size="lg" disabled={loading}>
              {loading ? 'Creating...' : 'Create & Auto-Fill'}
            </Button>
            <Link href="/dashboard">
              <Button type="button" variant="outline" size="lg" disabled={loading}>
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </main>
    </div>
  )
}
