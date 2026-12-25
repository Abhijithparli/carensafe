// Floating brand artwork on the right of a page's title band (from lg). `src`: a picture from public/brand/art.
const HeroArt = ({ src = "/brand/art/bloom.webp" }) => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-[max(1.5rem,calc((100vw-1240px)/2))] hidden items-center lg:flex">
    <img src={src} alt="" className="animate-float h-[min(76%,16rem)] w-auto object-contain drop-shadow-[0_14px_18px_rgba(108,63,178,0.22)]" />
  </div>
);

export default HeroArt;
