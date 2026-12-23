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
  const loaded = ref(false)

  let pending = null

  async function load() {
    if (loaded.value) return categories.value
    if (pending) return pending

    const config = useRuntimeConfig()

    pending = $fetch(`${config.public.strapiUrl}/api/courses/alphabetical-index`)
      .then((response) => {
        const directions = Array.isArray(response?.data) ? response.data : []

        categories.value = directions
          .filter((direction) => direction?.slug && direction?.title)
          .map((direction) => ({
            slug: direction.slug,
            title: direction.title,
            groups: buildGroups(direction.courses || [], direction.slug),
          }))

        loaded.value = true
        return categories.value
      })
      .finally(() => {
        pending = null
      })

    return pending
  }

  return {
    categories,
    loaded,
    load,
  }
})
