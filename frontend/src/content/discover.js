// Original texts and pictures of Discover. Admin › Website editor saves changes on top of these.
export const DISCOVER = {
  id: "discover",
  label: "Discover",
  path: "/discover",
  sections: {
    hero: {
      label: "Opening banner",
      value: {
        eyebrow: "Discover",
        title: "The scrapbook.",
        text: "Packs, sketches, colours and small scenes from the world we’re building around an ordinary pad.",
        image: "/brand/photos/morning.webp",
        button: { label: "Have a look", link: "#feature" },
      },
    },
    feature: {
      label: "Featured story",
      value: {
        visible: true,
        eyebrow: "Worth knowing",
        title: "One pack, one colour.",
        text: "Orange is 280 mm, pink is 320 mm, teal is 350 mm. Learn it once and you can grab the right pack without reading a word, even half asleep.",
        image: "/brand/photos/pack-duo.webp",
        imageDescription: "Two Care N Safe packs on cream fabric with cotton and dried flowers",
        button: { label: "Read our story", link: "/about" },
      },
    },
    gallery: {
      label: "Picture gallery",
      value: {
        eyebrow: "From our side of things",
        title: "Pinned to the board.",
        items: [
          { image: "/brand/products/normal.webp", title: "280 mm, in orange", description: "The normal flow pack on a soft orange background", group: "Packs" },
          { image: "/brand/photos/clock.webp", title: "Right on time", description: "A red alarm clock lying on a pad, on a pink background", group: "Photos" },
          { image: "/brand/products/heavy.webp", title: "350 mm, in teal", description: "The heavy flow pack on a light blue background", group: "Packs" },
          { image: "/brand/photos/yellow-coat.webp", title: "Out all day", description: "A woman in a yellow coat and dark hat walking down a street, seen from behind", group: "Photos" },
          { image: "/brand/products/family.webp", title: "Forty in a box", description: "The family pack on a lilac background", group: "Packs" },
          { image: "/brand/photos/tulips.webp", title: "Soft things", description: "Cotton balls and pink tulips on a wooden table", group: "Photos" },
          { image: "/brand/products/medium.webp", title: "320 mm, in pink", description: "The medium flow pack on a pink background", group: "Packs" },
          { image: "/brand/photos/pink-mat.webp", title: "A good stretch", description: "A woman stretching forward on a pink yoga mat", group: "Photos" },
          { image: "/brand/products/razor.webp", title: "The razor", description: "The Care N Safe razor pack on a lilac background", group: "Packs" },
          { image: "/brand/photos/cotton.webp", title: "Before it’s a pad", description: "A ripe cotton boll on the plant", group: "Photos" },
        ],
      },
    },
    statement: {
      label: "Statement",
      value: { visible: true, title: "It’s only a pad.", accent: "Until it’s a bad one." },
    },
    closing: {
      label: "Closing banner",
      value: {
        title: "Seen something you like?",
        text: "The packs in these pictures are all in the shop.",
        button: { label: "Go to the shop", link: "/shop" },
        secondButton: { label: "Read our story", link: "/about" },
      },
    },
  },
};
