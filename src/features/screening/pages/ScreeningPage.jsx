import { useState } from 'react'
import { Link } from 'react-router-dom'
import { VStack } from '@astryxdesign/core/VStack'
import HealthAssistantStage from '../components/HealthAssistantStage'
import ScreeningQuestionnaire from '../components/ScreeningQuestionnaire'

// The AI assistant is the health check. The questionnaire stays as the fallback for when the model is off.
export default function ScreeningPage() {
  const [mode, setMode] = useState('assistant')
  return (
    <VStack
      as="section"
      gap={5}
      className="bg-linear-to-b from-brand-50 via-white to-white px-4 py-7 sm:px-6 lg:py-10"
    >
      <VStack gap={5} className="mx-auto w-full max-w-6xl">
        <nav aria-label="Đường dẫn" className="text-xs text-slate-600">
          <Link to="/" className="hover:text-brand-600">
            Trang chủ
          </Link>{' '}
          / Kiểm tra sức khỏe
        </nav>
        {mode === 'assistant' ? (
          <HealthAssistantStage onUseQuestionnaire={() => setMode('questionnaire')} />
        ) : (
          <ScreeningQuestionnaire />
        )}
      </VStack>
    </VStack>
  )
}
