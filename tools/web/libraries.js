// Optional imports only. No analytics initialization or page injection.
export const animation = () => import('gsap')
export const graphics = () => import('pixi.js')
export const audio = () => import('howler')
export const translations = () => import('i18next')
export const errors = () => import('@sentry/browser')
export const analytics = () => import('posthog-js')
