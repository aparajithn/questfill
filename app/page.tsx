import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 to-neutral-100">
      {/* Header */}
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-neutral-900">QuestFill</div>
          <div className="flex gap-4">
            <Link href="/login">
              <Button variant="ghost">Log In</Button>
            </Link>
            <Link href="/signup">
              <Button>Start Free Trial</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl font-bold text-neutral-900 mb-6">
          Stop Losing Deals to Security Questionnaires
        </h1>
        <p className="text-xl text-neutral-600 mb-8 max-w-2xl mx-auto">
          AI-powered auto-fill for enterprise security assessments. Built for small B2B teams.
        </p>
        <Link href="/signup">
          <Button size="lg" className="text-lg px-8 py-6">
            Start Free Trial →
          </Button>
        </Link>
        <p className="text-sm text-neutral-500 mt-4">
          14-day free trial • No credit card required
        </p>
      </section>

      {/* Problem */}
      <section className="bg-white py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8">
            Enterprise prospects love your product. Then they send <em>this</em>:
          </h2>
          <div className="max-w-3xl mx-auto bg-neutral-100 p-8 rounded-lg border-2 border-neutral-300">
            <div className="text-sm text-neutral-500 mb-2">SecurityAssessment_Final_v2.xlsx</div>
            <div className="bg-white p-4 rounded border font-mono text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div className="font-bold">Question</div>
                <div className="font-bold">Answer</div>
                <div>1. What is your data-at-rest encryption standard?</div>
                <div className="text-neutral-400">...</div>
                <div>2. Describe your access control policies...</div>
                <div className="text-neutral-400">...</div>
                <div>3. What events do your logs capture?</div>
                <div className="text-neutral-400">...</div>
                <div className="text-neutral-500">...197 more questions</div>
                <div></div>
              </div>
            </div>
          </div>
          <p className="text-center text-lg text-neutral-700 mt-8 font-semibold">
            Your CTO just lost 6 hours. Your deal is on hold. Your competitor already responded.
          </p>
        </div>
      </section>

      {/* Solution */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-4xl font-bold text-center mb-12">
          Upload Your Docs Once. Auto-Fill Every Questionnaire.
        </h2>
        <div className="grid md:grid-cols-4 gap-6 max-w-5xl mx-auto">
          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-2xl mb-2">
                📤
              </div>
              <CardTitle>1. Upload</CardTitle>
              <CardDescription>
                SOC2 report, security policies, architecture docs
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center text-2xl mb-2">
                🧠
              </div>
              <CardTitle>2. AI Learns</CardTitle>
              <CardDescription>
                Extracts your security posture into a knowledge base
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-2xl mb-2">
                ✨
              </div>
              <CardTitle>3. Auto-Fill</CardTitle>
              <CardDescription>
                Paste any questionnaire, AI generates answers instantly
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center text-2xl mb-2">
                📋
              </div>
              <CardTitle>4. Review & Send</CardTitle>
              <CardDescription>
                Edit where needed, export, close the deal
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-neutral-900 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">Simple, Affordable Pricing</h2>
          <div className="max-w-md mx-auto bg-white text-neutral-900 rounded-lg p-8 shadow-xl">
            <div className="text-5xl font-bold mb-2">$49<span className="text-2xl text-neutral-500">/month</span></div>
            <div className="text-neutral-600 mb-6">Unlimited questionnaires</div>
            <ul className="text-left space-y-2 mb-8">
              <li className="flex items-center">
                <span className="mr-2">✓</span> Unlimited security documents
              </li>
              <li className="flex items-center">
                <span className="mr-2">✓</span> Unlimited questionnaires
              </li>
              <li className="flex items-center">
                <span className="mr-2">✓</span> AI-powered auto-fill
              </li>
              <li className="flex items-center">
                <span className="mr-2">✓</span> Excel, Word, PDF export
              </li>
              <li className="flex items-center">
                <span className="mr-2">✓</span> Email support
              </li>
            </ul>
            <Link href="/signup">
              <Button size="lg" className="w-full">Start Free Trial</Button>
            </Link>
          </div>
          <p className="mt-8 text-neutral-400">
            vs. Stacksi ($400+ per questionnaire) or Vanta ($500-$1k/month)
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white py-8">
        <div className="container mx-auto px-4 text-center text-neutral-600">
          <p>© 2026 QuestFill. Built for small B2B teams.</p>
        </div>
      </footer>
    </div>
  )
}
