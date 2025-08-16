# PostHog Analytics Setup

## Overview
PostHog analytics has been successfully integrated into your Buffy AI chatbot project. This setup tracks user interactions, chat sessions, authentication events, and feature usage.

## Configuration
- **API Key**: `phc_Hj6VlLTWEH8ApiExlWq5lJGpBBli8QbVCxxjzmxOr7D`
- **Host**: `https://us.i.posthog.com`
- **Person Profiles**: `identified_only` (only creates profiles for authenticated users)

## Files Modified/Created

### Core Analytics Files
- `src/providers/PostHogProvider.tsx` - PostHog React provider
- `src/hooks/useAnalytics.ts` - Custom analytics hook with tracking functions
- `analytics.js` - Updated to use posthog-js instead of posthog-node

### Integration Points
- `src/App.tsx` - Added PostHogProvider wrapper
- `src/pages/Index.tsx` - Page view tracking
- `src/pages/Auth.tsx` - Authentication event tracking
- `src/components/BuffyApp.tsx` - Chat session and feature usage tracking
- `src/components/ChatInput.tsx` - Message sending and generation control tracking

### Testing
- `src/components/AnalyticsTest.tsx` - Test component for verifying analytics
- `/analytics-test` route added for testing

## Events Being Tracked

### Authentication Events
- `user_login` - When user signs in
- `user_logout` - When user signs out
- `user_signup` - When user creates account (includes country, profession)

### Chat Events
- `chat_message_sent` - When user sends a message
  - Properties: `message_type` (user/assistant), `message_length`, `is_suggested_question`
- `chat_session_started` - When new chat session begins
- `chat_session_ended` - When chat session ends

### Page Views
- `$pageview` - Automatic page view tracking
  - `chat_app` - Main chat interface
  - `auth_page` - Authentication page
  - `analytics_test_page` - Test page

### Feature Usage
- `feature_used` - General feature usage tracking
  - `new_chat_session` - Starting new chat
  - `switch_chat_session` - Switching between chats
  - `stop_generation` - Stopping AI response generation
  - `analytics_testing` - Using test features

### Error Events
- `error_occurred` - When errors happen
  - `sign_in_failed`, `sign_up_failed` - Authentication errors
  - `sign_in_error`, `sign_up_error` - Unexpected errors

## Testing Your Setup

### 1. Quick Test
Visit `/analytics-test` in your app to send test events and verify PostHog is working.

### 2. Manual Testing
1. Sign up/sign in to trigger auth events
2. Send chat messages to trigger message events
3. Create new chat sessions
4. Switch between chat sessions
5. Stop AI generation mid-response

### 3. Verify in PostHog Dashboard
1. Go to https://us.i.posthog.com
2. Navigate to "Events" or "Live Events"
3. Look for the events listed above
4. Check user identification is working for authenticated users

## User Identification
- Users are automatically identified when they log in using their user ID from Supabase
- User properties include: email, created_at timestamp
- Anonymous users are not tracked (person_profiles: 'identified_only')

## Privacy & Performance
- PostHog is configured to not automatically capture page views (we do it manually)
- Page leave events are captured automatically
- Only essential user data is tracked
- Events are batched and sent efficiently

## Customization
You can easily add more tracking by using the `useAnalytics` hook in any component:

```tsx
const { trackEvent, trackFeatureUsage } = useAnalytics();

// Track custom events
trackEvent('custom_event_name', { property: 'value' });

// Track feature usage
trackFeatureUsage('feature_name', { context: 'additional_data' });
```

## Troubleshooting
- Check browser console for PostHog initialization messages
- Verify events in PostHog dashboard Live Events section
- Use the `/analytics-test` route to send test events
- Ensure user is authenticated for user identification to work
