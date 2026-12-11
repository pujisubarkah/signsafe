export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)
  return {
    ok: true,
    hasServerApiKey: Boolean(config.geminiApiKey),
    model: config.geminiModel || 'gemini-3.5-flash-lite'
  }
})
