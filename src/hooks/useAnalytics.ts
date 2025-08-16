import { usePostHog } from '@/providers/PostHogProvider';
import { useAuth } from './useAuth';
import { useEffect } from 'react';

export function useAnalytics() {
  const posthog = usePostHog();
  const { user } = useAuth();

  // Identify user when they log in
  useEffect(() => {
    if (user) {
      posthog.identify(user.id, {
        email: user.email,
        created_at: user.created_at,
      });
    }
  }, [user, posthog]);

  const trackEvent = (eventName: string, properties?: Record<string, any>) => {
    posthog.capture(eventName, properties);
  };

  const trackPageView = (pageName: string, properties?: Record<string, any>) => {
    posthog.capture('$pageview', {
      page: pageName,
      ...properties,
    });
  };

  const trackChatMessage = (messageType: 'user' | 'assistant', properties?: Record<string, any>) => {
    posthog.capture('chat_message_sent', {
      message_type: messageType,
      ...properties,
    });
  };

  const trackChatSession = (action: 'started' | 'ended', sessionId?: string, properties?: Record<string, any>) => {
    posthog.capture(`chat_session_${action}`, {
      session_id: sessionId,
      ...properties,
    });
  };

  const trackAuth = (action: 'login' | 'logout' | 'signup', properties?: Record<string, any>) => {
    posthog.capture(`user_${action}`, properties);
  };

  const trackError = (error: string, context?: Record<string, any>) => {
    posthog.capture('error_occurred', {
      error_message: error,
      ...context,
    });
  };

  const trackFeatureUsage = (feature: string, properties?: Record<string, any>) => {
    posthog.capture('feature_used', {
      feature_name: feature,
      ...properties,
    });
  };

  return {
    trackEvent,
    trackPageView,
    trackChatMessage,
    trackChatSession,
    trackAuth,
    trackError,
    trackFeatureUsage,
    posthog, // Expose the raw posthog instance for advanced usage
  };
}
