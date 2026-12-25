import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SectionHead from "../common/SectionHead";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { BTN_GRADIENT, BTN_LG, CONTAINER, FOCUS_RING } from "../../constants/customerTheme";

// There is no reviews feature yet, so nothing is claimed here
const ReviewsSection = () => (
  <section id="reviews" aria-labelledby="reviews-title" className="relative overflow-hidden bg-blush/55 py-section">
    <div className={CONTAINER}>
      <SectionHead
        id="reviews-title"
        align="center"
        number="08"
        eyebrow="Real women. Real experiences."
        title="Her experience says it best."
        lead="Comfort, protection and confidence - hear what women who choose Care N Safe have to say."
      />
      <div className="mx-auto mt-12 max-w-xl rounded-card border border-dashed border-[#e8d3e0] bg-cream/70 px-8 py-10 text-center">
        <p className="font-display text-2xl leading-snug text-plum-800">The first reviews are on their way.</p>
        <p className="mx-auto mt-4 max-w-md text-[0.9375rem] leading-relaxed text-ink-soft">
          Care N Safe publishes a review only when it comes from a real customer and a completed order, so this space stays open until
          there are experiences to share.
        </p>
        <p className="mt-6 text-sm text-ink-soft">
          Already using Care N Safe?{" "}
          <Link to={FRONTEND_ROUTES.CONTACT} className={`rounded-sm font-semibold text-brand-600 underline-offset-4 hover:underline ${FOCUS_RING}`}>
            Tell us how it went
          </Link>
        </p>
      </div>
      <div className="mt-16 text-center">
        <h3 className="display-md text-ink">Ready to experience Care N Safe?</h3>
        <Link to={FRONTEND_ROUTES.SHOP} className={`${BTN_GRADIENT} ${BTN_LG} mt-6`}>
          Shop Care N Safe
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    </div>
  </section>
);

export default ReviewsSection;
