import supabase from './supabaseClient'

/**
 * Track page view in analytics
 * @param {string} pagePath - The page path (e.g., '/', '/services')
 */
export const trackPageView = async (pagePath) => {
  try {
    // Skip tracking in development (optional - comment out to track in dev)
    // if (import.meta.env.DEV) return

    await supabase
      .from('page_views')
      .insert([
        {
          page_path: pagePath,
          user_agent: navigator.userAgent
        }
      ])
  } catch (error) {
    // Silently fail - don't break the app if tracking fails
    console.error('Analytics tracking error:', error)
  }
}