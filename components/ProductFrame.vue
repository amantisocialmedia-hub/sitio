<script setup lang="ts">
import type { StudioPhoto } from '~/utils/studioGallery'

const props = defineProps<{ photo: StudioPhoto, name: string }>()
const clipId = 'photo-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
const view = computed(() => {
  const [x, y, r, b] = props.photo.frame
  const side = Math.max(r - x, b - y) / 0.88
  return [(x + r - side) / 2, (y + b - side) / 2, side, side].join(' ')
})
</script>

<template>
  <svg class="product-frame" :viewBox="view" role="img" :aria-label="name + ' · ' + photo.label">
    <defs>
      <clipPath :id="clipId">
        <path v-if="photo.outline" :d="photo.outline" />
        <rect v-else :x="photo.frame[0]" :y="photo.frame[1]"
              :width="photo.frame[2] - photo.frame[0]" :height="photo.frame[3] - photo.frame[1]" />
      </clipPath>
    </defs>
    <image :href="photo.src" :width="photo.width" :height="photo.height"
           :clip-path="'url(#' + clipId + ')'" />
  </svg>
</template>

<style scoped>
.product-frame{display:block;background:#fff;width:100%;height:100%;user-select:none;overflow:hidden}
.product-frame.lb-img{width:min(92vw,88vh,940px);height:min(92vw,88vh,940px)}
:global(html.discreet) .product-frame image{filter:blur(20px)}
</style>
