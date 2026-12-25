// Original texts of the shop and the product pages. Admin › Website editor saves changes on top of these.
export const SHOP = {
  id: "shop",
  label: "Shop and products",
  path: "/shop",
  sections: {
    hero: {
      label: "Top of the shop",
      value: {
        eyebrow: "The shop",
        title: "Take your pick.",
        text: "Choose by flow, by length, or grab the big box and be done for a while.",
      },
    },
    empty: {
      label: "No products found",
      value: {
        title: "Nothing fits those filters",
        text: "Loosen one of them, or start again and see everything.",
        button: "Clear the filters",
        image: "/brand/shop/pack-family.webp",
      },
    },
    guide: {
      label: "Help choosing",
      value: {
        visible: true,
        title: "Still deciding?",
        text: "Go by your flow. Lighter days suit a shorter pad, heavier days and nights a longer one.",
      },
    },
    benefits: {
      label: "Reasons to buy",
      value: {
        visible: true,
        items: [
          { icon: "layers", title: "Same nine layers", text: "Every length is built the same way inside." },
          { icon: "wind", title: "Airy, front and back", text: "Perforated above, breathable below." },
          { icon: "truck", title: "No surprises at checkout", text: "Delivery is worked out in your cart before you pay." },
          { icon: "lock", title: "Safe payments", text: "UPI, cards and net banking, handled by Razorpay." },
        ],
      },
    },
    closing: {
      label: "Bottom of the shop",
      value: { title: "One less thing to run out of.", button: "Back to the shelf" },
    },
    features: {
      label: "Product page: features of pads",
      value: {
        items: [
          { icon: "wind", title: "Air on both sides", text: "A perforated top sheet and a back sheet that lets warmth escape." },
          { icon: "droplets", title: "Gel that holds on", text: "The Japanese gel core takes fluid in and keeps it off the surface." },
          { icon: "layers", title: "Nine-layer build", text: "Thin sheets, each with a single task, stacked in order." },
          { icon: "leaf", title: "Green tea inside", text: "Tea polyphenols, included to help keep odour down." },
          { icon: "sparkles", title: "Anion strip", text: "The band through the centre, there for a fresher feel." },
          { icon: "shield", title: "Wings that stay put", text: "They fold under and grip, so the pad moves with you." },
        ],
        highlights: ["Ten individually wrapped pads per flow pack", "Winged", "Made in India"],
      },
    },
    padUse: {
      label: "Product page: how to use a pad",
      value: {
        title: "Using your pad",
        steps: [
          { title: "Clean hands first", text: "Wash and dry your hands, then open the small wrapper." },
          { title: "Peel and press", text: "Take off the backing strip and press the pad on to the middle of your underwear. Fold both wings underneath." },
          { title: "Change in good time", text: "Every four to six hours is a good rhythm. Change sooner if it feels full, damp or uncomfortable." },
          { title: "Wrap and bin", text: "Roll the used pad up in its wrapper and put it in a bin. Please don’t flush it." },
        ],
        tips: ["Keep the pack somewhere cool and dry, out of the sun.", "Close the pack again after taking one out."],
      },
    },
    razorUse: {
      label: "Product page: how to use the razor",
      value: {
        title: "Using your razor",
        steps: [
          { title: "Soften", text: "Warm water for a minute or two, then soap or shaving gel." },
          { title: "Glide", text: "Short, light strokes the way the hair grows. Let the blade do the work." },
          { title: "Rinse", text: "Run the blade under water every few strokes." },
          { title: "Finish", text: "Rinse your skin, pat it dry and add a plain moisturiser if you like." },
        ],
        tips: ["Rinse and dry the razor after use.", "Keep it away from children.", "One razor, one person.", "Skip cuts, rashes and sore skin."],
      },
    },
  },
};
