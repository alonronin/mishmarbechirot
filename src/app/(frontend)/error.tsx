'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <CardTitle className="text-2xl">שגיאה</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">אירעה שגיאה בלתי צפויה. אנא נסו שנית.</p>
          {error.digest && (
            <p className="text-xs text-muted-foreground">קוד שגיאה: {error.digest}</p>
          )}
          <Button onClick={() => reset()}>נסה שנית</Button>
        </CardContent>
      </Card>
    </div>
  )
}
