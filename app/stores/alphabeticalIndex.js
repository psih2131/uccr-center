import { ref } from 'vue'
import { courseAlphabetKey, courseAlphabetLetter } from '~/utils/slugAlphabet'

function buildGroups(courses, directionSlug) {
  const map = new Map()

  for (const course of courses) {
    const title = String(course.title || '').trim()
    const courseSlug = course.slug
    if (!title || !courseSlug) continue

    const letter = courseAlphabetLetter(courseSlug, title)
    if (!map.has(letter)) map.set(letter, [])

    map.get(letter).push({
      title,
      directionSlug,
      courseSlug,
      sortKey: courseAlphabetKey(courseSlug, title),
    })
  }

  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b, 'ru'))
    .map(([letter, items]) => ({
      letter,
      items: items
        .sort((a, b) => a.sortKey.localeCompare(b.sortKey, 'ru') || a.title.localeCompare(b.title, 'ru'))
        .map(({ sortKey, ...item }) => item),
    }))
}

export const useAlphabeticalIndexStore = defineStore('alphabeticalIndex', () => {
  const categories = ref([])
  const pending = new Map()

  function isLoaded(slug) {
    return Boolean(categories.value.find((item) => item.slug === slug)?.loaded)
  }

  function applyPayload(payload) {
    const directions = Array.isArray(payload?.directions) ? payload.directions : []
    const loadedDirection = payload?.direction || null

    if (!categories.value.length) {
      categories.value = directions
        .filter((direction) => direction?.slug && direction?.title)
        .map((direction) => ({
          slug: direction.slug,
          title: direction.title,
          groups: [],
          loaded: false,
        }))
    }

    if (!loadedDirection?.slug) return

    categories.value = categories.value.map((category) => {
      if (category.slug !== loadedDirection.slug) return category

      return {
        ...category,
        groups: buildGroups(loadedDirection.courses || [], category.slug),
        loaded: true,
      }
    })
  }

  async function loadCategory(slug = '') {
    const requestedSlug = String(slug || '').trim()
    const firstSlug = categories.value[0]?.slug || ''

    if (requestedSlug && isLoaded(requestedSlug)) return categories.value
    if (!requestedSlug && firstSlug && isLoaded(firstSlug)) return categories.value

    const pendingKey = requestedSlug || '__first__'
    if (pending.has(pendingKey)) return pending.get(pendingKey)

    const config = useRuntimeConfig()
    const query = requestedSlug ? `?direction=${encodeURIComponent(requestedSlug)}` : ''

    const request = $fetch(`${config.public.strapiUrl}/api/courses/alphabetical-index${query}`)
      .then((response) => {
        applyPayload(response?.data)
        return categories.value
      })
      .finally(() => {
        pending.delete(pendingKey)
      })

    pending.set(pendingKey, request)
    return request
  }

  return {
    categories,
    isLoaded,
    loadCategory,
  }
})
