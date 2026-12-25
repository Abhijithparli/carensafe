import ContentLink from "../common/ContentLink";
import { useContent } from "../../hooks/common/useContent";
import { phoneHref } from "../../utils/content";
import { isCutout } from "../../utils/picture";
import { HOME } from "../../content/home";
import { SITE } from "../../content/site";
import { BTN_LG, BTN_OUTLINE, BTN_PLUM, BTN_WHITE, FOCUS_RING, SHELL } from "../../constants/customerTheme";

export const PartnerSection = () => {
  const { visible, title, text, button, image } = useContent(HOME, "partner");
  if (!visible) return null;
  return (
    <section aria-labelledby="partner-title" className="overflow-hidden bg-plum-800 text-white">
      <div className="mx-auto grid max-w-[1920px] lg:min-h-[36rem] lg:grid-cols-2">
        <div className="flex flex-col justify-center px-5 pt-16 sm:px-8 lg:order-2 lg:py-24 lg:pl-0 lg:pr-12">
          <h2 id="partner-title" className="display-lg">
            {title}
          </h2>
          <p className="mt-5 max-w-[48ch] text-lg font-medium leading-relaxed">{text}</p>
          <ContentLink to={button.link} className={`${BTN_WHITE} ${BTN_LG} mt-8 self-start`}>
            {button.label}
          </ContentLink>
        </div>
        <div className="relative mt-10 h-96 sm:h-[32rem] lg:mt-0 lg:h-auto">
          <img src={image} alt="" loading="lazy" className={`absolute inset-0 h-full w-full ${isCutout(image) ? "object-contain object-left-bottom lg:pt-10" : "object-cover"}`} />
        </div>
      </div>
    </section>
  );
};

export const ClosingSection = () => {
  const { visible, title, text, button, secondButton, image, imageDescription } = useContent(HOME, "closing");
  const { phone, hours } = useContent(SITE, "brand");
  if (!visible) return null;
  return (
    <section aria-labelledby="closing-title" className="overflow-hidden bg-field-blush text-ink">
      <div className={`${SHELL} grid items-center gap-10 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-12 lg:py-24`}>
        <div>
          <h2 id="closing-title" className="display-lg">
            {title}
          </h2>
          <p className="mt-5 max-w-[42ch] text-lg font-medium leading-relaxed">{text}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ContentLink to={button.link} className={`${BTN_PLUM} ${BTN_LG}`}>
              {button.label}
            </ContentLink>
            {secondButton.label && (
              <ContentLink to={secondButton.link} className={`${BTN_OUTLINE} ${BTN_LG}`}>
                {secondButton.label}
              </ContentLink>
            )}
          </div>
          <p className="mt-7 font-medium">
            <a href={phoneHref(phone)} className={`rounded-sm font-bold underline underline-offset-4 ${FOCUS_RING}`}>
              {phone}
            </a>
            <span className="block">{hours}</span>
          </p>
        </div>
        <img src={image} alt={imageDescription} loading="lazy" className={`w-full ${isCutout(image) ? "lg:-mr-10 lg:w-[calc(100%+2.5rem)] lg:max-w-none" : "rounded-card"}`} />
      </div>
    </section>
  );
};
