import { createContext, useContext, useEffect, ReactNode } from 'react';
import posthog from 'posthog-js';

interface PostHogContextType {
  posthog: typeof posthog;
}

const PostHogContext = createContext<PostHogContextType | undefined>(undefined);

interface PostHogProviderProps {
  children: ReactNode;
}

export function PostHogProvider({ children }: PostHogProviderProps) {
  useEffect(() => {
    // Initialize PostHog
    posthog.init('phc_Hj6VlLTWEH8ApiExlWq5lJGpBBli8QbVCxxjzmxOr7D', {
      api_host: 'https://us.i.posthog.com',
      person_profiles: 'identified_only',
      // Additional configuration options
      capture_pageview: false, // We'll manually capture pageviews
      capture_pageleave: true,
      loaded: (posthog) => {
        if (import.meta.env.DEV) {
          console.log('PostHog loaded successfully');
        }
      }
    });

    // Cleanup function
    return () => {
      posthog.reset();
    };
  }, []);

  return (
    <PostHogContext.Provider value={{ posthog }}>
      {children}
    </PostHogContext.Provider>
  );
}

export function usePostHog() {
  const context = useContext(PostHogContext);
  if (context === undefined) {
    throw new Error('usePostHog must be used within a PostHogProvider');
  }
  return context.posthog;
}
