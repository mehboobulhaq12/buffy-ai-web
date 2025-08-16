// analytics.js
import posthog from 'posthog-js'

posthog.init('phc_Hj6VlLTWEH8ApiExlWq5lJGpBBli8QbVCxxjzmxOr7D', {
    api_host: 'https://us.i.posthog.com',
    person_profiles: 'identified_only' // or 'always' to create profiles for anonymous users as well
})

export default posthog
