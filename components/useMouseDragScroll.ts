import { useRef, useState, type MouseEvent, type PointerEvent } from "react"

export default function useMouseDragScroll() {
  const [dragging, setDragging] = useState(false)
  const gesture = useRef<{ id: number; startX: number; scrollLeft: number; moved: boolean } | null>(null)
  const suppressClick = useRef(false)

  function end(event: PointerEvent<HTMLDivElement>) {
    if (gesture.current?.id !== event.pointerId) return
    gesture.current = null
    event.currentTarget.style.removeProperty("scroll-snap-type")
    setDragging(false)
  }

  return {
    "data-dragging": dragging,
    onPointerDown(event: PointerEvent<HTMLDivElement>) {
      suppressClick.current = false
      if (event.pointerType !== "mouse" || event.button !== 0) return
      const rail = event.currentTarget
      if (rail.scrollWidth <= rail.clientWidth) return
      gesture.current = { id: event.pointerId, startX: event.clientX, scrollLeft: rail.scrollLeft, moved: false }
    },
    onPointerMove(event: PointerEvent<HTMLDivElement>) {
      const current = gesture.current
      if (!current || current.id !== event.pointerId) return
      if (!(event.buttons & 1)) { end(event); return }
      const dx = event.clientX - current.startX
      if (!current.moved && Math.abs(dx) < 6) return
      const rail = event.currentTarget
      if (!current.moved) {
        current.moved = true
        suppressClick.current = true
        rail.setPointerCapture(event.pointerId)
        rail.style.scrollSnapType = "none"
        setDragging(true)
      }
      rail.scrollLeft = current.scrollLeft - dx
    },
    onPointerUp: end,
    onPointerCancel: end,
    onLostPointerCapture: end,
    onPointerLeave(event: PointerEvent<HTMLDivElement>) {
      if (!gesture.current?.moved) end(event)
    },
    onDragStart(event: React.DragEvent<HTMLDivElement>) {
      event.preventDefault()
    },
    onClickCapture(event: MouseEvent<HTMLDivElement>) {
      if (!suppressClick.current || event.detail === 0) return
      suppressClick.current = false
      event.preventDefault()
      event.stopPropagation()
    },
  }
}
