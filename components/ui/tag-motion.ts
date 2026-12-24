// Share one viewport observer across the inventory, lobby and previews.
// A hidden tag has no running animation or retained animation layers.
let viewport: IntersectionObserver | undefined
const observedTags = new Map<Element, boolean>()

function refreshAmbient() {
  for (const [tag, visible] of observedTags) tag.toggleAttribute('data-ambient', visible && !document.hidden)
}

function watchMythic(root: HTMLSpanElement) {
  if (typeof IntersectionObserver === 'undefined') return
  if (!viewport) {
    document.addEventListener('visibilitychange', refreshAmbient)
    viewport = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!observedTags.has(target)) continue
        observedTags.set(target, isIntersecting)
        target.toggleAttribute('data-ambient', isIntersecting && !document.hidden)
      }
    })
  }
  observedTags.set(root, false)
  viewport.observe(root)

  return () => {
    viewport?.unobserve(root)
    observedTags.delete(root)
    root.removeAttribute('data-ambient')
    if (!observedTags.size) {
      document.removeEventListener('visibilitychange', refreshAmbient)
      viewport?.disconnect()
      viewport = undefined
    }
  }
}

// The outside span stays still, so tilting never changes the pointer hit area.
// React 19 runs the returned cleanup when the ref is detached.
export function attachTagMotion(root: HTMLSpanElement) {
  const plate = root.querySelector<HTMLElement>('.prestige-plate')!
  const light = root.querySelector<HTMLElement>('.prestige-light')!
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const stopAmbient = root.dataset.finish === 'mythic' ? watchMythic(root) : undefined
  let frame = 0
  let rect: DOMRect | undefined
  let x = 0
  let y = 0

  function paint() {
    frame = 0
    plate.style.transform = `translateY(-1px) rotateX(${-y * 13}deg) rotateY(${x * 10}deg)`
    light.style.transform = `translate3d(${x * 46}%, ${y * 25}%, 0)`
  }

  function track(event: PointerEvent) {
    if (!rect || reduced.matches || !event.isPrimary) return
    x = Math.max(-1, Math.min(1, (event.clientX - rect.left) * 2 / rect.width - 1))
    y = Math.max(-1, Math.min(1, (event.clientY - rect.top) * 2 / rect.height - 1))
    if (!frame) frame = requestAnimationFrame(paint)
  }

  function start(event: PointerEvent) {
    if (!event.isPrimary || reduced.matches) return
    rect = root.getBoundingClientRect()
    root.dataset.tilting = 'true'
    track(event)
  }

  function reset() {
    cancelAnimationFrame(frame)
    frame = 0
    rect = undefined
    delete root.dataset.tilting
    plate.style.removeProperty('transform')
    light.style.removeProperty('transform')
  }

  function release(event: PointerEvent) {
    if (event.pointerType !== 'mouse') reset()
  }

  root.addEventListener('pointerenter', start)
  root.addEventListener('pointermove', track)
  root.addEventListener('pointerleave', reset)
  root.addEventListener('pointercancel', reset)
  root.addEventListener('pointerup', release)
  reduced.addEventListener('change', reset)

  return () => {
    stopAmbient?.()
    reset()
    root.removeEventListener('pointerenter', start)
    root.removeEventListener('pointermove', track)
    root.removeEventListener('pointerleave', reset)
    root.removeEventListener('pointercancel', reset)
    root.removeEventListener('pointerup', release)
    reduced.removeEventListener('change', reset)
  }
}
