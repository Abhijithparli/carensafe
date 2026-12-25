import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import StorePage from "../../components/Layout/StorePage";
import FadeIn from "../../components/common/FadeIn";
import HomeSectionLink from "../../components/common/HomeSectionLink";
import SectionHead from "../../components/common/SectionHead";
import StoryHero from "../../components/common/StoryHero";
import TextLink from "../../components/common/TextLink";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { BTN_LG, BTN_OUTLINE, BTN_PLUM, CONTAINER, SHELL } from "../../constants/customerTheme";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const SPLIT = "grid gap-y-10 lg:grid-cols-12 lg:gap-x-14";
const COPY = "space-y-5 text-[1.0625rem] leading-[1.68] text-ink-soft lg:col-span-6 lg:col-start-7 lg:pt-2";
const LINE = "font-display text-[1.5rem] leading-[1.28] text-ink sm:text-[1.75rem]";
const LABEL = "text-[0.6875rem] font-bold uppercase tracking-[0.2em]";

const STRUGGLES = [
  "Imagine a young girl at school, counting the hours until she can return home because there is no clean, private toilet where she can change her sanitary napkin.",
  "Imagine a working woman struggling to maintain her menstrual hygiene because suitable facilities are unavailable.",
];

const JOURNEY = [
  { title: "Idea", text: "Ordinary should never be the only choice for the woman you love." },
  { title: "Research", text: "What goes in has to be defensible. Made to IS 5405:2025, the Indian Standard for sanitary napkins." },
  { title: "Materials", text: "Japan Sumitomo SAP · Graphene · Chitosan · Nano silver" },
  { title: "Technology", text: "11 technologies working as 9 layers - each with a job, none for show." },
  { title: "Care N Safe", text: "Pads, combo packs and a razor, made by Care N Safe." },
];

const NUMBERS = [
  { value: "9", unit: "layers", title: "Protection built in sequence", text: "From the sheet that touches skin to the one that faces clothing, each layer has a single job." },
  { value: "4", unit: "named materials", title: "Advanced materials", text: "Japan Sumitomo SAP, graphene, nano silver and chitosan - chosen for what they do, not what they sound like." },
  { value: "11", unit: "technologies", title: "Nothing decorative", text: "Breathability, odour control, absorbency and flexibility, each addressed on purpose." },
];

const Band = ({ tone = "bg-white", label, children }) => (
  <section aria-label={label} className={`relative overflow-hidden py-section ${tone}`}>
    <div className={CONTAINER}>{children}</div>
  </section>
);

// Our Story: why Care N Safe exists, how it was made, what it stands for
const AboutPage = () => {
  usePageTitle("Our Story");

  return (
    <StorePage>
      <StoryHero
        eyebrow="Our Story"
        title="It started with a simple question."
        lead="“Menstruation is divine. Her health is precious. Why compromise on safety and quality when it comes to the women we love?”"
        image="/brand/belief-woman.webp"
        imageAlt="A woman going about an ordinary day in warm afternoon light"
      />

      <Band label="Our story">
        <div className={SPLIT}>
          <div className="lg:col-span-5">
            <SectionHead eyebrow="Our story" title="Born from a concern for every woman." />
          </div>
          <FadeIn className={COPY}>
            <p>
              Every woman has a story of strength, sacrifice, and love. Yet, menstruation remains a subject surrounded by silence,
              embarrassment, and misunderstanding.
            </p>
            <p>
              At Care N Safe, we believe menstruation is a natural part of life that deserves respect, understanding, and responsible
              care.
            </p>
            <p>
              A daughter, a wife, a mother, a sister - every woman deserves to manage her menstrual health with dignity, comfort, and
              confidence.
            </p>
            <p className={`${LINE} border-l-2 border-brand-500 pl-5`}>
              Menstruation is not a weakness to hide. It is a natural process that deserves to be understood and respected.
            </p>
          </FadeIn>
        </div>
      </Band>

      <Band label="The problem" tone="bg-cream">
        <SectionHead eyebrow="The problem" title="The silent struggles women face." />
        <ul className="mt-12 grid gap-x-14 sm:grid-cols-2 lg:mt-14">
          {STRUGGLES.map((text, index) => (
            <li key={text} className="border-t border-[#ecdfe9] py-6">
              <span className="font-display text-sm tabular-nums text-brand-500">0{index + 1}</span>
              <p className="mt-3 max-w-[40ch] font-display text-[1.25rem] leading-[1.4] text-ink sm:text-[1.375rem]">{text}</p>
            </li>
          ))}
        </ul>
        <div className={`mt-4 border-t border-[#ecdfe9] pt-10 lg:pt-12 ${SPLIT}`}>
          <p className={`${LINE} max-w-[24ch] lg:col-span-5`}>
            These are not merely inconveniences. They are challenges to women’s dignity and well-being.
          </p>
          <FadeIn className={COPY}>
            <p>
              Access to clean toilets, water, privacy, and proper disposal facilities is essential for menstrual hygiene. Changing
              sanitary napkins at appropriate intervals, following product instructions, and maintaining personal hygiene can help reduce
              discomfort and skin irritation.
            </p>
            <p>
              No girl should have to compromise her dignity because of inadequate facilities, and no woman should have to neglect her
              well-being because her needs are overlooked.
            </p>
          </FadeIn>
        </div>
      </Band>

      <Band label="Why we created Care N Safe" tone="bg-plum-800 text-cream">
        <p className="eyebrow text-blush/80">Why we created Care N Safe</p>
        <p className="mt-6 text-lg text-cream/75">We asked ourselves a simple question:</p>
        <FadeIn>
          <h2 className="mt-4 max-w-[30ch] font-display text-[clamp(1.875rem,6vw,2.5rem)] leading-[1.12] lg:text-[clamp(2.25rem,3.4vw,3rem)]">
            If we truly love and care for the women in our lives, why should their menstrual health ever be an afterthought?
          </h2>
        </FadeIn>
        <div className="mt-14 grid gap-x-12 gap-y-6 border-t border-cream/20 pt-8 text-[1.0625rem] leading-[1.68] text-cream/85 sm:grid-cols-2 lg:mt-16">
          <p className="max-w-[44ch]">
            This question strengthened our determination to bring Care N Safe to women - with a focus on absorbency, comfort, and
            thoughtful menstrual care.
          </p>
          <p className="max-w-[44ch]">
            Our sanitary napkins are designed to support women’s everyday menstrual needs, with different sizes and combo packs to suit
            different preferences.
          </p>
        </div>
      </Band>

      <Band label="The journey" tone="bg-cream">
        <SectionHead eyebrow="The journey" title="How a belief became a product." lead="Five steps, in the order they had to happen." />
        <div className="relative mt-14 lg:mt-16">
          <span
            aria-hidden="true"
            className="absolute left-[5px] top-2 h-full w-px bg-brand-gradient lg:left-0 lg:top-[5px] lg:h-px lg:w-full"
          />
          <ol className="grid gap-y-9 lg:grid-cols-5 lg:gap-x-8">
            {JOURNEY.map(({ title, text }) => (
              <li key={title} className="relative pl-8 lg:pl-0 lg:pt-8">
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-2 h-[11px] w-[11px] rounded-full bg-brand-500 ring-4 ring-cream lg:top-0"
                />
                <h3 className={`${LABEL} text-ink`}>{title}</h3>
                <p className="mt-2.5 max-w-[30ch] text-[0.9375rem] leading-[1.6] text-ink-soft">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Band>

      <Band label="Technology with purpose">
        <div className={SPLIT}>
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow="Technology with purpose"
              title="Technology should serve care."
              lead="Every material, layer and technology should have a purpose - to create a more comfortable and dependable menstrual-care experience."
            />
            <TextLink as={HomeSectionLink} section="technology" className="mt-8">
              Explore Our Technology
            </TextLink>
          </div>
          <ul className="lg:col-span-6 lg:col-start-7">
            {NUMBERS.map(({ value, unit, title, text }) => (
              <li key={unit} className="border-t border-[#ecdfe9] py-6 first:border-t-0 first:pt-0">
                <p className="flex items-baseline gap-3">
                  <span className="font-display text-[2.25rem] leading-none text-brand-500">{value}</span>
                  <span className={`${LABEL} text-ink-faint`}>{unit}</span>
                </p>
                <h3 className="mt-3 text-[0.9375rem] font-semibold text-ink">{title}</h3>
                <p className="mt-1.5 max-w-[48ch] text-[0.9375rem] leading-[1.6] text-ink-soft">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Band>

      <Band label="Social purpose" tone="bg-cream">
        <div className={SPLIT}>
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow="Social purpose"
              title="Our mission goes beyond a product."
              lead="We want to encourage open conversations about menstruation, promote informed choices, and help families and communities understand the importance of menstrual hygiene."
            />
            <TextLink as={HomeSectionLink} section="responsibility" className="mt-8">
              Our Social Responsibility
            </TextLink>
          </div>
          <FadeIn className="lg:col-span-6 lg:col-start-7 lg:pt-2">
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-display text-[clamp(2.75rem,8vw,3.5rem)] leading-none text-brand-500">10 lakh+</span>
              <span className={`${LABEL} text-ink-faint`}>women reached</span>
            </p>
            <p className="mt-5 max-w-[52ch] text-[1.0625rem] leading-[1.68] text-ink-soft">
              Through community outreach and awareness initiatives, including engagement with Christian dioceses, NSS, and SNDP networks,
              our programmes have reached more than 10 lakh women, according to our programme reach.
            </p>
            <p className="mt-8 max-w-[34ch] border-t border-[#ecdfe9] pt-6 font-display text-[1.375rem] leading-[1.32] text-ink sm:text-[1.5rem]">
              Every conversation is an opportunity to replace embarrassment with understanding and silence with awareness.
            </p>
          </FadeIn>
        </div>
      </Band>

      <Band label="Our vision">
        <div className={SPLIT}>
          <div className="lg:col-span-5">
            <SectionHead eyebrow="Our vision" title="A better future for every woman." />
          </div>
          <FadeIn className={COPY}>
            <p>
              We dream of a future where every school has clean toilets, every girl receives proper menstrual health education, and every
              woman has access to suitable menstrual hygiene products and reliable health information.
            </p>
            <p>
              We know that a single product cannot solve every challenge. But responsible products, greater awareness, and collective
              action can make a meaningful difference.
            </p>
            <p className="border-l-2 border-brand-500 pl-5 font-display text-[1.375rem] leading-[1.32] text-ink sm:text-[1.5rem]">
              We did not begin Care N Safe merely to introduce a product. We began with a purpose - to turn concern into care, awareness
              into action, and love into responsibility.
            </p>
            <p>
              To every parent, partner, educator, and community member who believes in women’s dignity, we invite you to be part of this
              mission.
            </p>
            <p className="font-semibold text-ink">
              Because caring for women means caring for families, strengthening communities, and supporting the well-being of future
              generations.
            </p>
          </FadeIn>
        </div>
      </Band>

      <Band label="Care first, safety always" tone="bg-lavender">
        <FadeIn className="mx-auto max-w-3xl text-center">
          <p className="eyebrow text-ink-soft">Care N Safe</p>
          <h2 className="mx-auto mt-6 max-w-[26ch] font-display text-[clamp(1.875rem,6vw,2.25rem)] leading-[1.15] text-ink lg:text-[clamp(2.25rem,3.4vw,2.75rem)]">
            Menstruation is divine. Her health is precious. Her dignity is our responsibility.
          </h2>
          <p className="mx-auto mt-7 max-w-[52ch] text-[1.0625rem] leading-[1.68] text-ink-soft sm:text-lg">
            Born from concern. Driven by compassion. Dedicated to women.
          </p>
          <p className="mt-12 font-display text-[clamp(2.5rem,9vw,3.25rem)] leading-[1.04] text-ink lg:text-[clamp(3rem,5vw,4.25rem)]">
            Care first.
            <br />
            Safety always.
          </p>
        </FadeIn>
      </Band>

      <section className="relative isolate overflow-hidden bg-cream pt-20 sm:pt-24 lg:pt-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(52%_62%_at_14%_8%,rgba(249,216,233,0.68),transparent_70%)]"
        />
        <div className={SHELL}>
          <h2 className="max-w-4xl font-display text-[clamp(2.25rem,8vw,3rem)] leading-[1.05] text-ink lg:text-[clamp(2.75rem,5vw,4.25rem)]">
            This is more than a sanitary napkin. <span className="text-gradient">This is care, by design.</span>
          </h2>
          <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <HomeSectionLink section="layers" className={`${BTN_PLUM} ${BTN_LG}`}>
              Explore Care N Safe
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </HomeSectionLink>
            <Link to={FRONTEND_ROUTES.SHOP} className={`${BTN_OUTLINE} ${BTN_LG}`}>
              Shop Products
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </StorePage>
  );
};

export default AboutPage;
