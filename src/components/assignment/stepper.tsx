import { cn } from '@/lib/utils'

const steps = [
  { num: 1, label: 'משמרת' },
  { num: 2, label: 'עיר' },
  { num: 3, label: 'קלפי' },
  { num: 4, label: 'מפלגה' },
  { num: 5, label: 'אישור גיל' },
]

export function Stepper({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center justify-between gap-1">
      {steps.map((step, i) => (
        <div key={step.num} className="flex flex-1 flex-col items-center gap-1">
          <div className="flex w-full items-center">
            <div
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-medium',
                step.num < currentStep && 'bg-primary text-primary-foreground',
                step.num === currentStep &&
                  'bg-primary text-primary-foreground ring-2 ring-primary/30 ring-offset-2',
                step.num > currentStep && 'bg-muted text-muted-foreground',
              )}
            >
              {step.num < currentStep ? '\u2713' : step.num}
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  'mx-1 h-0.5 flex-1',
                  step.num < currentStep ? 'bg-primary' : 'bg-muted',
                )}
              />
            )}
          </div>
          <span className="text-xs text-muted-foreground">{step.label}</span>
        </div>
      ))}
    </div>
  )
}
