'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'

export default function KnowledgeBasePage() {
  const [docs, setDocs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    checkAuth()
    fetchDocs()
  }, [])

  async function checkAuth() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
    }
  }

  async function fetchDocs() {
    try {
      const response = await fetch('/api/knowledge-base')
      const data = await response.json()
      if (data.docs) {
        setDocs(data.docs)
      }
    } catch (err) {
      console.error('Fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setError('')
    setSuccess('')
    setUploading(true)
    setUploadProgress(0)

    const formData = new FormData()
    formData.append('file', file)

    try {
      setUploadProgress(50)
      const response = await fetch('/api/knowledge-base/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed')
      }

      setUploadProgress(100)
      setSuccess(`Successfully uploaded ${file.name} and extracted ${data.factsExtracted} facts!`)
      fetchDocs()
      
      // Reset file input
      e.target.value = ''
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
      setTimeout(() => setUploadProgress(0), 1000)
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="text-2xl font-bold">QuestFill</Link>
          <nav className="flex gap-6">
            <Link href="/dashboard" className="text-neutral-600 hover:text-neutral-900">
              Dashboard
            </Link>
            <Link href="/knowledge-base" className="text-neutral-900 font-semibold">
              Knowledge Base
            </Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Knowledge Base</h1>
          <p className="text-neutral-600">
            Upload your security documents so AI can auto-fill questionnaires
          </p>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Upload Security Documents</CardTitle>
            <CardDescription>
              Supported formats: PDF, Word (.docx), Text (.txt)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {success && (
              <Alert className="mb-4 border-green-500 bg-green-50">
                <AlertDescription>{success}</AlertDescription>
              </Alert>
            )}
            {uploading && (
              <div className="mb-4">
                <p className="text-sm text-neutral-600 mb-2">Uploading and extracting knowledge...</p>
                <Progress value={uploadProgress} />
              </div>
            )}
            <div className="flex items-center gap-4">
              <Input
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={handleFileUpload}
                disabled={uploading}
                className="max-w-md"
              />
              <Button disabled={uploading}>
                {uploading ? 'Processing...' : 'Upload'}
              </Button>
            </div>
            <p className="text-sm text-neutral-500 mt-4">
              Examples: SOC2 reports, security policies, architecture diagrams, previous questionnaires
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Uploaded Documents</CardTitle>
            <CardDescription>
              {docs.length} document{docs.length !== 1 ? 's' : ''} in your knowledge base
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-neutral-500">Loading...</p>
            ) : docs.length > 0 ? (
              <div className="space-y-2">
                {docs.map((doc) => (
                  <div key={doc.id} className="p-4 border rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold">{doc.file_name}</h3>
                        <p className="text-sm text-neutral-500">
                          Uploaded {new Date(doc.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="text-xs text-neutral-500">{doc.file_type}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-neutral-500 text-center py-4">
                No documents uploaded yet. Upload your first document above.
              </p>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
