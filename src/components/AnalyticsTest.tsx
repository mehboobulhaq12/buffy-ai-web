import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAnalytics } from '@/hooks/useAnalytics';

export function AnalyticsTest() {
  const { trackEvent, trackPageView, trackChatMessage, trackFeatureUsage, trackError } = useAnalytics();

  const testEvents = [
    {
      name: 'Test Page View',
      action: () => trackPageView('analytics_test_page'),
      description: 'Track a page view event'
    },
    {
      name: 'Test Custom Event',
      action: () => trackEvent('test_button_clicked', { button_type: 'analytics_test' }),
      description: 'Track a custom event with properties'
    },
    {
      name: 'Test Chat Message',
      action: () => trackChatMessage('user', { message_length: 25, test: true }),
      description: 'Track a chat message event'
    },
    {
      name: 'Test Feature Usage',
      action: () => trackFeatureUsage('analytics_testing', { test_mode: true }),
      description: 'Track feature usage'
    },
    {
      name: 'Test Error Event',
      action: () => trackError('Test error message', { context: 'analytics_testing' }),
      description: 'Track an error event'
    }
  ];

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>PostHog Analytics Test</CardTitle>
        <CardDescription>
          Test PostHog analytics integration by clicking the buttons below. 
          Check your PostHog dashboard to see the events.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {testEvents.map((test, index) => (
          <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h3 className="font-medium">{test.name}</h3>
              <p className="text-sm text-muted-foreground">{test.description}</p>
            </div>
            <Button onClick={test.action} variant="outline">
              Send Event
            </Button>
          </div>
        ))}
        
        <div className="mt-6 p-4 bg-muted rounded-lg">
          <h4 className="font-medium mb-2">How to verify:</h4>
          <ol className="text-sm text-muted-foreground space-y-1">
            <li>1. Click the buttons above to send test events</li>
            <li>2. Go to your PostHog dashboard at https://us.i.posthog.com</li>
            <li>3. Navigate to Events or Live Events to see the tracked events</li>
            <li>4. Look for events like 'test_button_clicked', 'chat_message_sent', etc.</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}
