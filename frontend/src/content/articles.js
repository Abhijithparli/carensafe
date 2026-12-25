// Original text of the health guides, by address (/menstrual-health/<name>), in reading order. In `body`, a blank line starts
// a new paragraph and "- " starts a list line. Admin › Website editor saves changes on top of these.
const guide = (label, value) => ({ label, value });

export const ARTICLES = {
  id: "guides",
  label: "Health guides",
  path: "/menstrual-health",
  sections: {
    "your-cycle": guide("Guide: the cycle", {
      topic: "The cycle",
      title: "How to read your own cycle",
      summary: "Where to start counting, what happens in between, and why day 14 is a poor guess.",
      minutes: "6",
      image: "/brand/photos/clock.webp",
      sections: [
        { title: "Start counting on day one", body: "Day one is the first day of real bleeding, not spotting. Your cycle runs from that day until the day before your next period begins. If you count from the day bleeding stops, every cycle looks shorter than it is.\n\nMost adults land somewhere between 21 and 35 days. In the first years of having periods, gaps of up to about 45 days are common. The rhythm usually changes once more in the years before menopause." },
        { title: "What happens in between", body: "Think of it as one long wave with four parts:\n\n- Period: hormones are low and the lining of the uterus comes away, usually over two to seven days.\n- Build-up: an egg ripens in the ovary while estrogen restores the lining. It begins on day one, so it overlaps with your period.\n- Ovulation: a hormone surge releases the egg.\n- Wind-down: progesterone holds the lining steady. When it falls, the next period starts." },
        { title: "Forget day 14", body: "Day 14 only fits a tidy 28-day cycle. Ovulation is linked to your next period and tends to come about 12 to 16 days before it. With a 35-day cycle, that is closer to day 21.\n\nThe stretch before ovulation is the flexible part. A busy or stressful month often makes it longer, and the whole cycle shifts with it. Missing ovulation once in a while also happens and is rarely a concern by itself." },
        { title: "Keep a simple record", body: "Note the first day of each period for three or four months. That is enough to see your own range, and your own range tells you far more than an average does.\n\nIt also helps a doctor. “I used to be around 29 days and now it’s 45” is much easier to work with than “it’s all over the place”.\n\nApps and calculators, ours included, only estimate. They can’t tell whether you ovulated, so please don’t use them to prevent pregnancy." },
      ],
    }),
    "period-hygiene": guide("Guide: hygiene", {
      topic: "Hygiene",
      title: "Staying fresh without overdoing it",
      summary: "What to do, what to skip, and how to get rid of used pads properly.",
      minutes: "5",
      image: "/brand/photos/tulips.webp",
      sections: [
        { title: "How often to change", body: "For pads, every four to six hours is a good habit, and sooner if it feels full or damp. Follow the pack if it says otherwise.\n\nTampons need stricter timing because of a rare but serious illness called toxic shock syndrome. Stay within the time on the packet and pick the lowest absorbency that works for you. Cups and discs come with their own cleaning steps, so read those once from start to finish." },
        { title: "Washing", body: "Clean hands before and after changing are the most useful habit of all.\n\nFor your body, warm water on the outside is plenty. The vagina looks after itself.\n\n- Skip douching. It upsets the natural balance.\n- Be wary of perfumed washes, wipes and sprays. They are a common cause of itching.\n- If a strong smell stays, or comes with itching, soreness or unusual discharge, see a doctor instead of covering it up." },
        { title: "Throwing pads away", body: "Roll the used pad up, wrap it in the wrapper of the new one and put it in a bin. Never flush it: pads swell and block pipes.\n\nNo bin in the toilet at school or work? Ask for one. It’s a normal request, and you won’t be the only person who needed it." },
        { title: "Which product is cleanest?", body: "None of them wins. Pads, tampons, cups, discs and period underwear are all hygienic when used as directed.\n\nChoose by your life: how heavy your first days are, how long you’re away from a bathroom, whether you can wash something in private, and what you can buy nearby." },
      ],
    }),
    "period-pain": guide("Guide: pain", {
      topic: "Pain",
      title: "Cramps: easing them, and knowing your limit",
      summary: "Where the pain comes from, what really helps, and when it’s time for a doctor.",
      minutes: "6",
      image: "/brand/photos/white-sheet.webp",
      sections: [
        { title: "Why it hurts", body: "Your uterus is a muscle. During a period it tightens to push out its lining, and when it squeezes hard, less blood reaches it for a moment. That is a cramp.\n\nThe chemicals that set this off, called prostaglandins, can also bring nausea, loose motions and headaches. So feeling unwell all over has one cause, not five.\n\nFor most people the first day or two are the worst." },
        { title: "Things that help", body: "- Warmth. A hot water bottle on your belly or lower back is simple and well supported.\n- Light movement, such as a walk or some stretching.\n- Pain relief from the pharmacy. Ibuprofen works for many, paracetamol is another option. Ask the pharmacist first if you have asthma, stomach or kidney trouble, are pregnant or take other medicine.\n- Sleep. Everything hurts more when you’re short of it.\n- Hormonal treatment, which is something to discuss with a doctor." },
        { title: "Things that don’t", body: "Avoiding baths, swimming or exercise won’t ease cramps.\n\nA pad won’t either. That includes ours. The right pad can make a hard day more comfortable, but no pad treats pain, so be careful with any that claims to." },
        { title: "When it’s too much", body: "Please see a doctor if:\n\n- pain keeps you away from school or work\n- ordinary painkillers don’t touch it\n- it has become clearly worse than before\n- it also hurts between periods or during sex\n- you’re bleeding very heavily or between periods\n\nConditions such as endometriosis, adenomyosis and fibroids can be behind severe pain. Only a doctor can check for them, and asking early can save you years." },
      ],
    }),
    "nutrition-and-wellbeing": guide("Guide: food, sleep and movement", {
      topic: "Everyday care",
      title: "Food, sleep and movement through the month",
      summary: "What’s worth trying, what’s mostly marketing, and a word about iron.",
      minutes: "5",
      image: "/brand/photos/green-tea.webp",
      sections: [
        { title: "Basics first", body: "Regular meals, enough water, sleep and a bit of movement do more than any special food.\n\nYou’ll see plenty of diets that promise to balance your hormones. The evidence behind most of them is weak. If a food makes you feel good, enjoy it. You don’t need a plan with a name." },
        { title: "Keep an eye on iron", body: "You lose some iron when you bleed. With heavy periods month after month, that can add up to low iron and leave you tired, pale or out of breath on the stairs.\n\nGood sources are red meat, beans, lentils, tofu, dark green leaves and fortified cereals. Something with vitamin C, like a squeeze of lemon, helps your body take in iron from plants.\n\nDon’t start iron tablets on a hunch. Too much is harmful, and a simple blood test shows whether you need them." },
        { title: "Coffee, salt and alcohol", body: "Some people find coffee makes them jittery or their breasts more tender before a period. Salty food can add to bloating, and alcohol can spoil sleep.\n\nTry cutting back for a month and see. If nothing changes, carry on as you were." },
        { title: "Moving and moods", body: "You can exercise on any day of your cycle. Go hard, go gently or take the day off, depending on how you feel.\n\nFeeling low, snappy or anxious before a period is common. If it regularly upsets your work, studies or relationships, tell a doctor. There are treatments that help." },
      ],
    }),
    "myths-and-facts": guide("Guide: myths", {
      topic: "Myths",
      title: "Twelve period myths, gently retired",
      summary: "Kitchens, pickles, hair washing and other things that deserve a second look.",
      minutes: "6",
      image: "/brand/photos/yellow-coat.webp",
      sections: [
        { title: "Myths about blood", body: "- “It’s impure.” It is blood and tissue from the uterus. Nothing more mysterious than that.\n- “If it smells, you’re not clean.” A mild scent is normal. A strong smell that stays, especially with itching or soreness, is a question for a doctor.\n- “Clots are always bad.” Small ones are common on heavy days. Mention it if you often pass large ones." },
        { title: "Myths about what you mustn’t do", body: "- “No baths, no swimming, no sport.” All fine. Movement and warmth often ease cramps.\n- “Don’t wash your hair.” There is no reason for this one at all.\n- “Don’t cook, don’t touch the pickles, don’t enter the temple room.” These are customs, not health rules. What anyone chooses to follow is personal, but food is perfectly safe." },
        { title: "Myths about timing", body: "- “Everyone has 28 days.” Anywhere from 21 to 35 is usual for adults, and longer for many teenagers.\n- “You ovulate on day 14.” It depends on your next period, so it moves with your cycle.\n- “You can’t get pregnant during a period.” It is unlikely but it does happen.\n- “Irregular means infertile.” Not true. Cycles that stay irregular are worth checking, but they don’t decide whether you can have children." },
        { title: "Myths about talking", body: "- “It’s embarrassing.” Only while nobody does it. Speaking up is how a girl gets a pad at school and how bad pain gets treated.\n- “Boys don’t need to know.” They do. Boys who understand become kinder classmates, partners and fathers." },
      ],
    }),
    "first-periods": guide("Guide: first periods", {
      topic: "First periods",
      title: "Getting ready for a first period",
      summary: "For girls who are curious, and for the grown-ups who want to say the right thing.",
      minutes: "6",
      image: "/brand/photos/cotton.webp",
      sections: [
        { title: "When will it come?", body: "Often around twelve, but any time from about eight to sixteen can be normal. Breasts usually start to develop first, and a period tends to follow within two years or so.\n\nSee a doctor if there are no signs of puberty by thirteen, or no period by fifteen or sixteen. It’s often nothing, but good to check." },
        { title: "The early months are messy", body: "The first periods may come six weeks apart, twice in a month, or skip a month. Light one time, heavy the next. For most girls this calms down over a year or two.\n\nWriting down the dates makes it feel less random. Cramps, spots and mood swings may appear, or not. Both are fine." },
        { title: "Pack a little pouch", body: "Put it in the school bag now, before it’s needed:\n\n- two or three pads\n- a clean pair of underwear in a small bag\n- a few tissues\n- a thin jacket or scarf to tie around the waist\n- the name of a teacher or friend to go to\n\nLeaks happen to everyone, at every age. Rinse with cold water, not hot, and the stain usually comes out." },
        { title: "For parents and teachers", body: "Bring it up early and keep it light. A first period is far less scary for a girl who knew it was coming.\n\nUse the real words. If you don’t know an answer, say so and look it up together. Tell the boys as well, because teasing mostly comes from not knowing.\n\nAt school, four things make the difference: a door that locks, water and soap, a bin inside the toilet, and spare pads she can get without a speech." },
      ],
    }),
    "when-to-seek-help": guide("Guide: seeing a doctor", {
      topic: "Seeing a doctor",
      title: "When to stop wondering and book a visit",
      summary: "Signs to take seriously, signs that can’t wait, and how to be heard.",
      minutes: "5",
      image: "/brand/photos/morning.webp",
      sections: [
        { title: "First, breathe", body: "This list can’t diagnose you, and most of these things turn out to be treatable. That is a good reason to go, not a reason to put it off." },
        { title: "Make an appointment if", body: "- you fill a pad or tampon every hour or two for several hours\n- pain stops you living normally, or medicine doesn’t help\n- your cycle has changed and not changed back\n- you bleed between periods, after sex or after menopause\n- you’ve had no period for three months and aren’t pregnant\n- your periods haven’t started by fifteen or sixteen\n- your mood or symptoms regularly disrupt school, work or sleep\n\nYou don’t need to measure anything. If bleeding is getting in the way of your life, that is reason enough." },
        { title: "Get help today if", body: "- you’re bleeding very heavily and feel faint, breathless or your heart is racing\n- you have sudden, severe pain unlike your usual cramps\n- you have a high fever, vomiting or a rash while using a tampon or cup. Take it out and get care straight away\n- you’re bleeding and you are, or could be, pregnant" },
        { title: "Make the visit count", body: "Bring your dates from the last few months, even roughly. Write your questions down and put the most important one first.\n\nTell the doctor what you can’t do because of it: “I miss two days of work every month” says more than “it’s bad”.\n\nIf you leave feeling brushed off, you’re allowed to ask someone else." },
      ],
    }),
  },
};

export const GUIDE_SLUGS = Object.keys(ARTICLES.sections);
