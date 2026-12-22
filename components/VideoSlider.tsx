"use client"

import { useRef, useState } from "react"
import { Swiper, SwiperSlide } from "swiper/react"
import { Pagination } from "swiper/modules"
import type { SwiperRef } from "swiper/react"
import { type MerchantCardData } from "@/components/LifeCards"
import VideoPlayer from "@/components/VideoPlayer"
import "swiper/css"
import "swiper/css/pagination"

export default function VideoSlider({ merchants, favorites, onToggleFav }: { merchants: MerchantCardData[]; favorites: Set<string>; onToggleFav: (slug: string) => void }) {
  const [active, setActive] = useState(0)
  const swiperRef = useRef<SwiperRef>(null)
  const videos = merchants.filter(merchant => Boolean(merchant.videoUrl))
  return <Swiper ref={swiperRef} modules={[Pagination]} slidesPerView={1.24} spaceBetween={12} centeredSlides centeredSlidesBounds breakpoints={{ 640: { slidesPerView: 2.4 }, 1024: { slidesPerView: 4, centeredSlides: false } }} pagination={{ clickable: true }} onSlideChange={swiper => setActive(swiper.activeIndex)} className="life-video-slider !pb-8">
    {videos.map((merchant, index) => <SwiperSlide key={merchant._id}>
      <div className="h-[500px] md:h-[450px]">
        <VideoPlayer url={merchant.videoUrl!} title={merchant.name} logo={merchant.logo} slug={merchant.slug} poster={merchant.coverImage || merchant.images?.[0]} active={active === index} isLiked={favorites.has(merchant.slug)} onLike={() => onToggleFav(merchant.slug)} onSelect={() => { setActive(index); swiperRef.current?.swiper.slideTo(index) }} viewCount={merchant.viewCount} />
      </div>
    </SwiperSlide>)}
  </Swiper>
}
