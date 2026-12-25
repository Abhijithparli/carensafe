import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight } from "lucide-react";
import StorePage from "../../components/Layout/StorePage";
import CycleCalculator from "../../components/Health/CycleCalculator";
import CycleWheel from "../../components/Health/CycleWheel";
import GuideList from "../../components/Health/GuideList";
import MythList from "../../components/Health/MythList";
import FadeIn from "../../components/common/FadeIn";
import SectionHead from "../../components/common/SectionHead";
import StoryHero from "../../components/common/StoryHero";
import TextLink from "../../components/common/TextLink";
import { FRONTEND_ROUTES, healthArticlePath } from "../../constants/frontendRoutes";
import { HEALTH_DISCLAIMER, HEALTH_SOURCES } from "../../constants/healthGuides";
import { CONTAINER, FOCUS_RING } from "../../constants/customerTheme";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const PILL = `group inline-flex h-12 shrink-0 items-center gap-2 rounded-btn bg-plum-800 px-6 text-sm font-semibold text-cream transition-colors hover:bg-plum-900 ${FOCUS_RING}`;
const LABEL = "text-[0.6875rem] font-bold uppercase tracking-[0.16em]";
const BODY = "text-[0.9375rem] leading-[1.7] text-ink-soft";

const NORMAL = [
  { label: "Cycle length", value: "Often 21–35 days", text: "Measured from the first day of one period to the day before the next. In the first years after periods begin, cycles are commonly longer and less predictable - sometimes up to about 45 days - and usually settle with time. They shift again approaching menopause." },
  { label: "Duration", value: "Often 2–7 days", text: "Some people bleed for two days and some for a week, and both can be ordinary for the person having them. A lasting change from your own usual length is more meaningful than the number itself." },
  { label: "Flow", value: "Usually heaviest early", text: "There is no volume you are supposed to reach. Clinical guidance has largely moved away from millilitres towards a simpler question: is the bleeding limiting what you can do? If it is, that is reason enough to ask about it." },
  { label: "Colour", value: "Bright red to dark brown", text: "Darker blood is generally older blood that took longer to leave the body, which is why the start and the end of a period often look different from the middle." },
  { label: "Symptoms", value: "Wide, and personal", text: "Cramping, tender breasts, bloating, headaches, tiredness, changes in mood, appetite or sleep. Some people notice a great deal and some notice almost nothing. Neither is a problem in itself." },
  { label: "Timing", value: "Rarely identical", text: "Stress, illness, travel, sleep, weight change, exercise, breastfeeding and contraception can all move a cycle. A few days either way is common and does not need explaining." },
];

const HYGIENE = [
  { title: "Change regularly", text: "Change menstrual products according to the product instructions, your flow and your own comfort. Heavier days simply mean more often." },
  { title: "Keep hands clean", text: "Wash your hands before and after changing a menstrual product. It is the easiest habit on this list and the one most often skipped in a hurry." },
  { title: "Keep the area clean", text: "Washing the outside with plain warm water is enough. The vagina cleans itself, and scented washes, douches and antiseptics tend to irritate rather than help." },
  { title: "Dispose responsibly", text: "Wrap used disposable products and put them in a bin, following local waste-management guidance. Flushing blocks drains and moves the problem downstream." },
  { title: "Choose what suits you", text: "Pads, tampons, cups, discs, period underwear - the right product is the one that fits your flow, your day and your circumstances. None of them is more hygienic in the abstract." },
];

const EVERYDAY = [
  { label: "School", image: "/brand/responsibility-student.webp", title: "She should be able to learn without embarrassment.", text: "A spare product in a bag, a teacher who can be asked, and a toilet with a door that locks and a bin inside it. Most missed lessons are a facilities problem, not a health one." },
  { label: "Work", image: "/brand/life-work.webp", title: "She should be able to work with dignity and access to appropriate facilities.", text: "Somewhere private to change, somewhere to wash, and a bin that gets emptied. Being able to step away for five minutes without explaining why covers most of what is actually needed." },
  { label: "Travel", image: "/brand/life-travel.webp", title: "She should be able to travel with confidence and preparation.", text: "Enough supplies for longer than you expect to be away, something to wrap and carry used products in, and a rough idea of when your period is due. Long journeys and time changes can shift the timing." },
];

const SEEK_ADVICE = [
  "Bleeding that soaks through a pad or tampon every hour or two, for several hours in a row",
  "Pain that regularly stops you doing ordinary things, or that ordinary painkillers do not touch",
  "A period pattern that changes significantly and stays changed",
  "Bleeding between periods, after sex, or after menopause",
  "Periods that stop for three months or more when you are not pregnant",
  "Symptoms that substantially interfere with school, work, sleep or daily life",
  "Any concern about pregnancy or another reproductive-health issue",
];

const Section = ({ id, tone = "bg-white", children }) => (
  <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-16 overflow-hidden py-section ${tone}`}>
    <div className={CONTAINER}>{children}</div>
  </section>
);

const MenstrualHealthPage = () => {
  usePageTitle("Menstrual Health");

  return (
    <StorePage>
      <StoryHero
        eyebrow="Menstrual Health"
        title="Understand your cycle. Understand your body."
        titleClass="max-w-[16ch] text-[clamp(2.4rem,7.4vw,3.4rem)] leading-[1.04] lg:text-[clamp(2.9rem,4.4vw,4.2rem)]"
        lead="Menstruation is a natural part of life. Understanding your cycle, hygiene and body can help you make informed choices with confidence."
        image="/brand/life-move.webp"
        imageAlt="A woman exercising outdoors in early morning light"
      >
        <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
          <a href="#taboo" className={PILL}>
            Explore Menstrual Health
            <ArrowDown aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
          </a>
          <TextLink to={FRONTEND_ROUTES.SHOP}>Shop Care N Safe</TextLink>
        </div>
        <p className="mt-8 max-w-[46ch] text-xs leading-relaxed text-ink-faint">{HEALTH_DISCLAIMER}</p>
      </StoryHero>

      <Section id="taboo">
        <p className="eyebrow text-ink-soft">Break the taboo</p>
        <h2 id="taboo-title" className="mt-5 max-w-[20ch] font-display text-[clamp(2rem,5.6vw,2.75rem)] leading-[1.08] text-ink lg:text-[clamp(2.5rem,3.6vw,3.5rem)]">
          Menstruation is not something to hide.
        </h2>
        <p className="mt-6 max-w-[62ch] text-[1.0625rem] leading-[1.68] text-ink-soft sm:text-lg">
          Periods are a natural biological process, yet conversations around menstruation are still surrounded by embarrassment, myths and
          silence.
        </p>
        <FadeIn className="mt-16 border-t border-plum-800/10 pt-14 font-display text-[clamp(1.85rem,7vw,2.6rem)] leading-[1.16] text-ink sm:mt-20 sm:pt-16 lg:text-[clamp(2.6rem,4.4vw,4rem)]">
          <p>Periods are normal.</p>
          <p>Questions are normal.</p>
          <p className="text-gradient">Talking about them should be normal too.</p>
        </FadeIn>
      </Section>

      <Section id="cycle" tone="bg-cream">
        <SectionHead
          id="cycle-title"
          eyebrow="The cycle"
          title="Understanding the menstrual cycle"
          lead="Four phases, described the way they actually behave - overlapping, uneven, and different from one person to the next."
        />
        <CycleWheel />
        <p className="mt-14 max-w-[70ch] border-l-2 border-brand-200 pl-5 text-[0.875rem] leading-[1.7] text-ink-soft">
          A cycle is drawn as a circle because it repeats, not because it keeps time. Length, symptoms and even whether ovulation happens
          can differ between people, and between one of your own cycles and the next.
        </p>
      </Section>

      <section aria-label="Period and ovulation calculator" className="bg-white pt-18 sm:pt-24 lg:pt-28">
        <div className={CONTAINER}>
          <CycleCalculator />
        </div>
      </section>

      <Section id="normal">
        <SectionHead
          id="normal-title"
          eyebrow="What is normal?"
          title="Every cycle is different."
          lead="Your own pattern is the most useful baseline you have. A change from it tells you more than any comparison to someone else."
        />
        <dl className="mt-14 border-t border-plum-800/10">
          {NORMAL.map(({ label, value, text }) => (
            <div
              key={label}
              className="grid gap-x-8 gap-y-3 border-b border-plum-800/10 py-7 md:grid-cols-[minmax(0,9rem)_minmax(0,14rem)_1fr] md:items-baseline"
            >
              <dt className={`${LABEL} text-ink-faint`}>{label}</dt>
              <dd className="font-display text-[1.375rem] leading-tight text-ink sm:text-2xl">{value}</dd>
              <dd className={`max-w-[62ch] ${BODY}`}>{text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="hygiene" tone="bg-cream">
        <p className="eyebrow text-ink-soft">Menstrual hygiene</p>
        <h2 id="hygiene-title" className="display-lg mt-5 max-w-[22ch] text-ink">
          Good menstrual hygiene is more than choosing a pad.
        </h2>
        <ol className="mt-14 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {HYGIENE.map(({ title, text }, index) => (
            <li key={title} className="border-t border-plum-800/12 pt-5">
              <p className="font-display text-[1.75rem] leading-none text-brand-500">0{index + 1}</p>
              <h3 className={`mt-4 font-sans text-ink ${LABEL}`}>{title}</h3>
              <p className={`mt-3 max-w-[42ch] ${BODY}`}>{text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="everyday" tone="bg-lavender">
        <SectionHead
          id="everyday-title"
          eyebrow="School, work & travel"
          title="Her period shouldn’t stop her day."
          lead="Most of what gets in the way is not the bleeding. It is a missing bin, a door that does not lock, or the feeling that you have to explain yourself."
        />
        <ul className="mt-14 grid gap-10 lg:mt-16 lg:grid-cols-3 lg:gap-8">
          {EVERYDAY.map(({ label, image, title, text }) => (
            <li key={label} className="mx-auto w-full max-w-md lg:max-w-none">
              <img
                src={image}
                alt=""
                width={800}
                height={1000}
                loading="lazy"
                className="aspect-[4/5] w-full rounded-[20px] object-cover shadow-[0_26px_54px_-32px_rgba(36,21,37,0.36)]"
              />
              <p className={`mt-6 text-brand-500 ${LABEL}`}>{label}</p>
              <h3 className="mt-3 font-display text-[1.375rem] leading-snug text-ink">{title}</h3>
              <p className={`mt-3 max-w-[46ch] ${BODY}`}>{text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="myths">
        <SectionHead
          id="myths-title"
          eyebrow="Myths & facts"
          title="What people say, and what is actually true."
          lead="Six beliefs that still circulate. The cost of them is not embarrassment - it is missed school, untreated pain and questions nobody felt able to ask."
        />
        <MythList />
      </Section>

      <Section id="seek-advice" tone="bg-cream">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-20">
          <SectionHead
            id="seek-advice-title"
            eyebrow="When to seek advice"
            title="Know when something deserves attention."
            lead="Most period symptoms are ordinary. A few are worth describing to someone who can examine you - persistent, unusual, or a clear change from your own pattern."
          />
          <div>
            <h3 className={`font-sans text-ink-faint ${LABEL}`}>Worth a conversation</h3>
            <ul className="mt-5 border-t border-plum-800/10">
              {SEEK_ADVICE.map((text) => (
                <li key={text} className="flex gap-4 border-b border-plum-800/10 py-4">
                  <span aria-hidden="true" className="mt-[0.6rem] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
                  <span className={`max-w-[62ch] ${BODY}`}>{text}</span>
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-[62ch] font-display text-[1.375rem] leading-snug text-ink sm:text-[1.625rem]">
              If you are concerned about your symptoms, speak with a qualified healthcare professional.
            </p>
            <p className={`mt-4 max-w-[62ch] ${BODY}`}>
              None of these means something is wrong. They are the things worth describing to someone who can examine you and answer
              properly - which is the whole point of noticing them.
            </p>
            <TextLink to={healthArticlePath("when-to-seek-help")} className="mt-8">
              Read the full guide
            </TextLink>
          </div>
        </div>
      </Section>

      <Section id="responsibility" tone="bg-plum-800 text-cream">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="eyebrow text-blush/80">Everyone’s responsibility</p>
            <h2 id="responsibility-title" className="display-lg mt-5 max-w-[20ch]">
              Menstrual health is not only a woman’s issue.
            </h2>
            <p className="mt-6 max-w-[54ch] text-lg leading-relaxed text-cream/75">
              Girls need accurate information. Boys need understanding. Families need open conversations. Schools and workplaces need
              supportive facilities.
            </p>
            <div className="mt-12 border-t border-cream/20 pt-10 font-display text-[clamp(1.75rem,6vw,2.4rem)] leading-[1.14] lg:text-[clamp(2.2rem,3.4vw,3.1rem)]">
              <p>Knowledge creates confidence.</p>
              <p className="text-blush">Dignity creates change.</p>
            </div>
          </div>
          <img
            src="/brand/life-rest.webp"
            alt=""
            width={800}
            height={1000}
            loading="lazy"
            className="aspect-[4/5] w-full rounded-[22px] object-cover shadow-[0_34px_68px_-30px_rgba(0,0,0,0.55)] lg:col-span-5 lg:ml-auto lg:max-w-[22rem] xl:max-w-[26rem]"
          />
        </div>
      </Section>

      <GuideList />

      <section aria-labelledby="health-shop-title" className="bg-cream pt-14 sm:pt-16 lg:pt-20">
        <div className={CONTAINER}>
          <div className="flex flex-col gap-8 border-t border-plum-800/12 pt-10 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
            <div>
              <p className={`text-brand-500 ${LABEL}`}>Care N Safe</p>
              <h2 id="health-shop-title" className="mt-4 font-display text-[1.75rem] leading-snug text-ink sm:text-[2rem]">
                Thoughtful care for every cycle.
              </h2>
              <p className={`mt-3 max-w-[48ch] ${BODY}`}>Explore menstrual-care products designed with comfort and protection in mind.</p>
            </div>
            <Link to={FRONTEND_ROUTES.SHOP} className={`${PILL} self-start lg:self-auto`}>
              Shop Care N Safe
              <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="mt-12 space-y-2 border-t border-plum-800/8 pt-8 text-xs leading-relaxed text-ink-faint">
            <p>{HEALTH_DISCLAIMER}</p>
            <p className="max-w-[80ch]">Sources: {HEALTH_SOURCES}</p>
          </div>
        </div>
      </section>
    </StorePage>
  );
};

export default MenstrualHealthPage;
