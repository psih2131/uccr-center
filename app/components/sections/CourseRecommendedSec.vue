<template>
  <section v-if="items.length" class="course-similar">
    <div class="container">
      <div class="course-similar__head">
        <h2 class="section-title">Похожие программы ({{ items.length }})</h2>
        <div class="course-similar__head-action">
          <ButtonsBtnPill title="Смотреть все программы" type="link" :to="catalogTo" />
        </div>
      </div>

      <div class="course-similar__slider-wrap">
        <ClientOnly>
          <button
            v-if="showControls"
            class="slider-nav course-similar__nav course-similar__nav--prev"
            type="button"
            aria-label="Назад"
            @click="swiper.prev()"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12.2929 5.29289C12.6834 4.90237 13.3166 4.90237 13.7071 5.29289L19.7071 11.2929C19.8946 11.4804 20 11.7348 20 12C20 12.2652 19.8946 12.5196 19.7071 12.7071L13.7071 18.7071C13.3166 19.0976 12.6834 19.0976 12.2929 18.7071C11.9024 18.3166 11.9024 17.6834 12.2929 17.2929L16.5858 13L5 13C4.44772 13 4 12.5523 4 12C4 11.4477 4.44772 11 5 11L16.5858 11L12.2929 6.70711C11.9024 6.31658 11.9024 5.68342 12.2929 5.29289Z" fill="#145771"/>
            </svg>
          </button>

          <swiper-container ref="sliderRef" class="course-similar__slider" :init="false">
            <swiper-slide v-for="(item, index) in items" :key="item.id || item.slug || index">
              <SectionsCourseSimilarCard :item="item" :height="cardHeight" />
            </swiper-slide>
          </swiper-container>

          <button
            v-if="showControls"
            class="slider-nav course-similar__nav course-similar__nav--next"
            type="button"
            aria-label="Вперёд"
            @click="swiper.next()"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12.2929 5.29289C12.6834 4.90237 13.3166 4.90237 13.7071 5.29289L19.7071 11.2929C19.8946 11.4804 20 11.7348 20 12C20 12.2652 19.8946 12.5196 19.7071 12.7071L13.7071 18.7071C13.3166 19.0976 12.6834 19.0976 12.2929 18.7071C11.9024 18.3166 11.9024 17.6834 12.2929 17.2929L16.5858 13L5 13C4.44772 13 4 12.5523 4 12C4 11.4477 4.44772 11 5 11L16.5858 11L12.2929 6.70711C11.9024 6.31658 11.9024 5.68342 12.2929 5.29289Z" fill="#145771"/>
            </svg>
          </button>

          <template #fallback>
            <div class="course-similar__grid">
              <SectionsCourseSimilarCard
                v-for="(item, index) in items"
                :key="item.id || item.slug || index"
                :item="item"
              />
            </div>
          </template>
        </ClientOnly>
      </div>

      <ClientOnly>
        <div v-if="showControls" class="course-similar__dots">
          <button
            v-for="(_, index) in items"
            :key="index"
            class="course-similar__dot"
            :class="{ 'course-similar__dot--active': activeIndex === index }"
            type="button"
            :aria-label="`Слайд ${index + 1}`"
            @click="goTo(index)"
          ></button>
        </div>
      </ClientOnly>

      <div class="course-similar__foot">
        <ButtonsBtnPill title="Смотреть все программы" type="link" :to="catalogTo" />
      </div>
    </div>
  </section>
</template>

<script setup>
const props = defineProps({
  items: {
    type: Array,
    default: () => [],
  },
  directionSlug: {
    type: String,
    default: '',
  },
})

const route = useRoute()
const config = useRuntimeConfig()
const { catalogUrl, courseUrl } = useCity()

const colors = ['#5DA0BA', '#66AF5E', '#966DC3']
const sliderRef = ref(null)
const activeIndex = ref(0)
const slidesPerView = ref(3)
const cardHeight = ref(null)

const slugs = computed(() =>
  (props.items || [])
    .map((item) => (typeof item === 'string' ? item : item?.slug))
    .filter(Boolean),
)

const fallbackDirection = computed(
  () => props.directionSlug || String(route.params.id || 'rabochie-professii'),
)

const catalogTo = computed(() => catalogUrl(fallbackDirection.value))

const coursesQuery = computed(() => {
  const params = {
    'fields[0]': 'title',
    'fields[1]': 'slug',
    'fields[2]': 'subtitle',
    'fields[3]': 'time',
    'fields[4]': 'form_learning',
    'fields[5]': 'default_price',
    'populate[direction][fields][0]': 'title',
    'populate[direction][fields][1]': 'slug',
    'populate[category_direction][fields][0]': 'title',
    'pagination[pageSize]': Math.max(slugs.value.length, 1),
  }

  slugs.value.forEach((slug, index) => {
    params[`filters[slug][$in][${index}]`] = slug
  })

  return params
})

const { data: coursesResponse } = await useFetch(`${config.public.strapiUrl}/api/courses`, {
  key: () => `course-recommended-${slugs.value.join(',')}`,
  immediate: slugs.value.length > 0,
  query: coursesQuery,
  watch: [slugs],
})

function formatHours(time) {
  if (!time) return '—'
  return /час/i.test(String(time)) ? time : `${time} часов`
}

const items = computed(() => {
  const list = coursesResponse.value?.data || []
  const order = new Map(slugs.value.map((slug, index) => [slug, index]))

  return [...list]
    .sort((a, b) => (order.get(a.slug) ?? 0) - (order.get(b.slug) ?? 0))
    .map((course, index) => {
      const directionSlug = course.direction?.slug || fallbackDirection.value

      return {
        id: course.documentId || course.id || course.slug,
        slug: course.slug,
        category: course.category_direction?.title || course.direction?.title || '',
        title: course.title || '',
        text: course.subtitle || '',
        hours: formatHours(course.time),
        format: course.form_learning || '—',
        price: course.default_price != null ? `${course.default_price} ₽` : '',
        color: colors[index % colors.length],
        to: courseUrl(directionSlug, course.slug),
      }
    })
})

function syncSlidesPerView() {
  const width = window.innerWidth
  if (width <= 760) slidesPerView.value = 1
  else if (width <= 1240) slidesPerView.value = 2
  else slidesPerView.value = 3
}

async function waitImages(root) {
  const images = [...root.querySelectorAll('img')]
  await Promise.all(
    images.map((img) => {
      if (img.complete) return Promise.resolve()
      return new Promise((resolve) => {
        img.addEventListener('load', resolve, { once: true })
        img.addEventListener('error', resolve, { once: true })
      })
    }),
  )
}

async function measureCardHeight() {
  await nextTick()
  const root = sliderRef.value
  if (!root?.querySelectorAll) return

  await waitImages(root)
  if (document.fonts?.ready) await document.fonts.ready

  cardHeight.value = null
  await nextTick()

  const cards = [...root.querySelectorAll('.program-card')]
  if (!cards.length) return

  cardHeight.value = Math.max(...cards.map((card) => card.offsetHeight))
  await nextTick()
  getInstance()?.update?.()
}

function onResize() {
  syncSlidesPerView()
  measureCardHeight()
}

watch([sliderRef, items], () => {
  if (sliderRef.value) measureCardHeight()
}, { flush: 'post' })

onMounted(() => {
  syncSlidesPerView()
  if (sliderRef.value) measureCardHeight()
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
})

const showControls = computed(() => items.value.length > slidesPerView.value)

const swiper = useSwiper(sliderRef, {
  slidesPerView: 1,
  spaceBetween: 21,
  breakpoints: {
    761: { slidesPerView: 2, spaceBetween: 20 },
    1241: { slidesPerView: 3, spaceBetween: 21 },
  },
  loop: items.value.length > 1,
  on: {
    init() {
      measureCardHeight()
    },
    slideChange(instance) {
      activeIndex.value = instance.realIndex
    },
  },
})

const getInstance = () => sliderRef.value?.swiper ?? sliderRef.value

const goTo = (index) => {
  const instance = getInstance()
  if (!instance) return
  if (typeof instance.slideToLoop === 'function') {
    instance.slideToLoop(index)
    return
  }
  instance.slideTo?.(index)
}
</script>
