import { useEffect, useRef } from 'react'
import { VStack } from '@astryxdesign/core/VStack'
import { Feedback } from '@/shared/components/ui/Workflow'
import ScreeningStepper from './ScreeningStepper'
import RegionSelection from './RegionSelection'
import ScreeningQuestions from './ScreeningQuestions'
import ScreeningResult from './ScreeningResult'
import { useScreening } from '../hooks/use-screening'

/** The step-by-step questionnaire. Shown only when the AI assistant is switched off on the server. */
export default function ScreeningQuestionnaire() {
  const flow = useScreening()
  const pageRef = useRef(null)
  useEffect(() => {
    pageRef.current?.focus({ preventScroll: true })
    pageRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [flow.step, flow.questionIndex])
  return (
    <VStack ref={pageRef} tabIndex={-1} gap={5} className="scroll-mt-24 outline-none">
      <ScreeningStepper step={flow.step} />
      <Feedback command={flow.command} />
      {flow.step === 0 && (
        <RegionSelection
          region={flow.region}
          onSelect={flow.selectRegion}
          onContinue={() => flow.setStep(1)}
        />
      )}
      {flow.step === 1 && <ScreeningQuestions flow={flow} />}
      {flow.step === 2 && flow.result && <ScreeningResult flow={flow} />}
    </VStack>
  )
}
