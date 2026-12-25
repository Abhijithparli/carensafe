// The 9 layers and 11 technologies shown on the home page

// `fill`: colour in the layer stack drawing; `scale`: how much smaller than the outer sheets; `width` + `tint`: phone bars
export const LAYERS = [
  { title: "Breathable top sheet", text: "Soft, perforated surface that moves fluid away on contact and lets air through.", fill: "#ffffff", scale: 1, bar: "w-full bg-white" },
  { title: "Anion strip", text: "Releases negative ions to control odour-causing microbes and keep the pad feeling fresh.", fill: "#f9d3e4", scale: 0.86, bar: "w-[86%] bg-[#fdf3f8]" },
  { title: "Tea polyphenol layer", text: "Green-tea antioxidants that neutralise odour naturally instead of masking it.", fill: "#dcebdc", scale: 0.87, bar: "w-[87%] bg-[#fbe9f3]" },
  { title: "Chitosan layer", text: "Natural bio-polymer contributing gentle antimicrobial protection.", fill: "#f3e6cd", scale: 0.88, bar: "w-[88%] bg-[#f8e4f1]" },
  { title: "Nano silver layer", text: "Limits bacterial growth on the pad surface through the day.", fill: "#c9cdd6", scale: 0.89, bar: "w-[89%] bg-[#f4e1f1]" },
  { title: "Graphene layer", text: "Nano-thin flexibility, so the pad adapts to movement without bulk.", fill: "#3f3d45", scale: 0.9, bar: "w-[90%] bg-[#efddf2]" },
  { title: "Far infrared layer", text: "Responds to body warmth to support circulation and ease discomfort.", fill: "#f6d9cf", scale: 0.91, bar: "w-[91%] bg-[#eadaf2]" },
  { title: "Japan Sumitomo SAP core", text: "High-absorption core that locks liquid away and holds the surface dry.", fill: "#f4f1f6", scale: 0.94, bar: "w-[94%] bg-[#e7d9f3]" },
  { title: "Breathable back sheet", text: "Leak-proof yet air-permeable base - protection without a plastic feel.", fill: "#fbf7fb", scale: 1, bar: "w-full bg-[#f7f2fb]" },
];

export const FEATURES_11 = [
  "Tea Polyphenols (Green Tea)",
  "Graphene",
  "Anion Strip",
  "Magnetic Chip",
  "Nano Silver",
  "Far Infrared",
  "Chitosan",
  "Soft & Breathable Hot Air Cotton Layer",
  "High Absorption Capacity",
  "Aloe Vera Cooling Effect",
  "9-Layer Protection System",
];

export const TECHNOLOGY_GROUPS = [
  {
    title: "Comfort",
    items: [
      { title: "Soft & Breathable Hot Air Cotton Layer", text: "Chemical-free, fragrance-free, breathable back sheet." },
      { title: "Aloe Vera Cooling Effect", text: "Naturally soothing & refreshing." },
      { title: "Far Infrared", text: "Natural far-infrared energy from graphene." },
    ],
  },
  {
    title: "Absorption",
    items: [
      { title: "High Absorption Capacity", text: "Japan-origin Sumitomo absorbent gel that holds the surface dry." },
      { title: "9-Layer Protection System", text: "Nine layers working in sequence, each with a single job." },
    ],
  },
  {
    title: "Protection",
    items: [
      { title: "Tea Polyphenols (Green Tea)", text: "Natural antioxidants, antibacterial, antifungal & anti-odor." },
      { title: "Anion Strip", text: "Neutralizes odor-causing bacteria." },
      { title: "Nano Silver", text: "Scientifically proven antimicrobial action." },
      { title: "Chitosan", text: "Natural biopolymer with antimicrobial activity." },
    ],
  },
  {
    title: "Advanced",
    items: [
      { title: "Graphene", text: "Antibacterial material with far-infrared properties." },
      { title: "Magnetic Chip", text: "Innovative chip design to support overall feminine hygiene." },
    ],
  },
];
