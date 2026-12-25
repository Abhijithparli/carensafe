import { isCutout } from "../../utils/picture";

// Rounded photo. Our cut-out people stand on a soft pink-lilac ground; any other picture fills the frame.
const Portrait = ({ src, alt = "", shape = "aspect-[4/5]", className = "", eager = false }) => (
  <div className={`relative overflow-hidden rounded-[22px] bg-brand-gradient-soft shadow-[0_34px_68px_-34px_rgba(42,22,87,0.42)] ${shape} ${className}`}>
    <img
      src={src}
      alt={alt}
      {...(eager ? { fetchPriority: "high" } : { loading: "lazy" })}
      className={`absolute inset-0 h-full w-full ${isCutout(src) ? "object-contain object-bottom" : "photo-settle object-cover"}`}
    />
  </div>
);

export default Portrait;
