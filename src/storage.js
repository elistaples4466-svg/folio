// Folio was first built as a Claude artifact, where window.storage is
// provided. Outside that environment, fall back to localStorage with the
// same async get/set shape so App.jsx doesn't need to know the difference.
if (typeof window !== "undefined" && !window.storage) {
  window.storage = {
    async get(key) {
      const value = window.localStorage.getItem(key)
      return value === null ? null : { key, value }
    },
    async set(key, value) {
      window.localStorage.setItem(key, value)
      return { key, value }
    },
  }
}
