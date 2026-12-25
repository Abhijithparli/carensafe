// Original texts and pictures of Our Story. Admin › Website editor saves changes on top of these.
export const ABOUT = {
  id: "about",
  label: "Our Story",
  path: "/about",
  sections: {
    hero: {
      label: "Opening banner",
      value: {
        eyebrow: "Our story",
        title: "We started with the awkward aisle.",
        accent: "",
        text: "Whispered requests. Newspaper-wrapped packets. A shelf of near-identical boxes and nobody to ask. We thought buying pads could feel a lot more normal than that.",
        image: "/brand/people/confident.webp",
        imageDescription: "A smiling woman holding out a Care N Safe pack",
      },
    },
    beginning: {
      label: "How it began",
      value: {
        visible: true,
        eyebrow: "How it began",
        title: "A simple worry, in Alappuzha.",
        body: "Care N Safe comes from Alappuzha, Kerala. It began with a worry about the women in our own lives: that something they rely on every month was being chosen with very little to go on, and rarely talked about at all.\n\nSo we set ourselves two jobs. Make a pad we would hand to our own sisters without hesitating. And talk about it the way you would talk about anything else in the house.",
        quote: "If it’s going to be part of someone’s month, it should be easy to understand and easy to forget about.",
      },
    },
    everyday: {
      label: "Everyday problems",
      value: {
        visible: true,
        eyebrow: "What we kept hearing",
        title: "Small problems that take up a whole day.",
        items: [
          { text: "The classroom where the only toilet has no lock, so you hold on until the last bell and hope for the best." },
          { text: "The twelve-hour shift with one short break, and a pad that was meant to last “up to” something." },
        ],
        statement: "None of that is dramatic. It’s just tiring, month after month.",
        body: "Clean toilets, water, privacy and a bin with a lid do more for period care than any product can. We can’t build those from here.\n\nWhat we can do is take care of our part: a pad that stays soft, stays in place, and comes with straight answers about how long to wear it and how to throw it away.",
      },
    },
    question: {
      label: "The question (dark section)",
      value: {
        visible: true,
        eyebrow: "Why we made our own",
        lead: "One evening somebody asked:",
        title: "“If you had to wear it yourself for eight hours, would you still pick this one?”",
        textLeft: "The honest answer was no. So we went looking for softer materials, a core that holds on to what it takes in, and wings that don’t give up by lunchtime.",
        textRight: "We also stopped pretending every day is the same. That’s why there are three lengths, and a family pack that lets you mix them.",
      },
    },
    journey: {
      label: "Five steps",
      value: {
        visible: true,
        eyebrow: "From worry to pack",
        title: "How it came together.",
        text: "Five steps. Not always in a straight line, but these are the ones that counted.",
        items: [
          { title: "Listen", text: "Ask the women around us what annoys them about the pads they buy." },
          { title: "Choose", text: "A Japanese gel core, a hot-air cotton top and a back sheet that breathes." },
          { title: "Layer", text: "Nine thin sheets, stacked so each one has a single task." },
          { title: "Size", text: "280, 320 and 350 mm, each in its own colour so you can tell them apart." },
          { title: "Send", text: "Packed and posted from Alappuzha to doors across India." },
        ],
      },
    },
    numbers: {
      label: "Numbers",
      value: {
        visible: true,
        eyebrow: "In plain numbers",
        title: "Easy to count, easy to check.",
        text: "No secret formulas. Here is what you’ll actually find in the box.",
        button: { label: "See the nine layers", link: "/#layers" },
        items: [
          { number: "9", unit: "layers", title: "In every pad", text: "From the sheet you feel to the one that faces your clothes." },
          { number: "3", unit: "lengths", title: "280, 320 and 350 mm", text: "Orange, pink and teal, so you can grab the right one half asleep." },
          { number: "40", unit: "pads", title: "In the family pack", text: "Mixed lengths, or all in the one you like best." },
        ],
      },
    },
    today: {
      label: "Beyond the product",
      value: {
        visible: true,
        eyebrow: "Beyond the box",
        title: "We’d also like to be useful.",
        text: "A good pad solves one part of the month. A good answer solves another.",
        button: { label: "Read the guides", link: "/menstrual-health" },
        number: "7",
        unit: "free guides",
        body: "On cycles, pain, hygiene, first periods and when to see a doctor. Written in plain language and open to everyone, customer or not.",
        statement: "The more ordinary the words, the easier it is to ask for help when it matters.",
      },
    },
    vision: {
      label: "Looking ahead",
      value: {
        visible: true,
        eyebrow: "Looking ahead",
        title: "The month we’re hoping for.",
        body: "One where a twelve-year-old already knows what’s happening before it happens. Where asking for a pad at work sounds like asking for a pen. Where every school toilet has a door that locks.\n\nWe’re a small company and we make one small thing. But small things that turn up every month have a way of adding up.",
        quote: "Make it well. Explain it simply. Never make anyone feel awkward for needing it.",
        bodyAfter: "If you’re a teacher, a parent or someone who’d like to help, write to us. We’d love the company.",
      },
    },
    motto: {
      label: "Our motto",
      value: {
        visible: true,
        eyebrow: "Care N Safe",
        title: "Three rules on our wall: be soft, be clear, be kind.",
        text: "Started in Kerala. Made in India. Meant for ordinary days.",
        lineOne: "Good to wear.",
        lineTwo: "Easy to trust.",
      },
    },
    closing: {
      label: "Closing banner",
      value: {
        title: "Now you know us.",
        accent: "Come and see what we make.",
        button: { label: "Visit the shop", link: "/shop" },
        secondButton: { label: "Say hello", link: "/contact" },
      },
    },
  },
};
