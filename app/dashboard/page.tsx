import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default async function DashboardPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/login')
  }

  const { data: questionnaires } = await supabase
    .from('questionnaires')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(10)

  const { data: docs } = await supabase
    .from('knowledge_base_docs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(5)

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="text-2xl font-bold">QuestFill</Link>
          <nav className="flex gap-6 items-center">
            <Link href="/knowledge-base" className="text-neutral-600 hover:text-neutral-900">
              Knowledge Base
            </Link>
            <Link href="/questionnaires/new">
              <Button>+ New Questionnaire</Button>
            </Link>
            <form action={async () => {
              'use server'
              const supabase = await createClient()
              await supabase.auth.signOut()
              redirect('/login')
            }}>
              <Button variant="ghost" type="submit">Sign Out</Button>
            </form>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-neutral-600">Welcome back, {user.email}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/knowledge-base">
                <Button variant="outline" className="w-full justify-start">
                  📤 Upload Security Documents
                </Button>
              </Link>
              <Link href="/questionnaires/new">
                <Button variant="outline" className="w-full justify-start">
                  ✨ Create New Questionnaire
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Knowledge Base Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-neutral-600">Documents uploaded:</span>
                  <span className="font-semibold">{docs?.length || 0}</span>
                </div>
                {(docs?.length || 0) === 0 && (
                  <p className="text-sm text-neutral-500 mt-4">
                    Upload your security documents to enable AI auto-fill
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Questionnaires</CardTitle>
              <CardDescription>Your most recent security questionnaires</CardDescription>
            </div>
            <Link href="/questionnaires/new">
              <Button>+ New</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {questionnaires && questionnaires.length > 0 ? (
              <div className="space-y-4">
                {questionnaires.map((q) => (
                  <Link key={q.id} href={`/questionnaires/${q.id}`}>
                    <div className="p-4 border rounded-lg hover:bg-neutral-50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold">{q.title}</h3>
                          {q.client_name && (
                            <p className="text-sm text-neutral-600">{q.client_name}</p>
                          )}
                        </div>
                        <Badge variant={
                          q.status === 'completed' ? 'default' : 
                          q.status === 'in_review' ? 'secondary' : 
                          'outline'
                        }>
                          {q.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-neutral-500">
                        Created {new Date(q.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-neutral-500">
                <p>No questionnaires yet.</p>
                <Link href="/questionnaires/new">
                  <Button className="mt-4">Create Your First Questionnaire</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
