// Original texts used on every page: menu, footer, company details, login and sign-up, small notes. Admin › Website editor saves
// changes on top of these.
export const SITE = {
  id: "site",
  label: "Header, footer and shared texts",
  path: "/",
  sections: {
    brand: {
      label: "Logo and company details",
      hint: "Used in the header, the footer, the contact page and the closing banner.",
      value: {
        logo: "/brand/logo-mark.png",
        companyName: "Care N Safe",
        address: "Ward: 12, Building No: 267, Aiswaria, Pazhaveedu, Alappuzha - 688 009",
        mapLink: "https://www.google.com/maps/search/?api=1&query=Pazhaveedu+Alappuzha+Kerala+688009",
        phone: "+91 70128 18281",
        phone2: "+91 70128 18200",
        email: "customercare@carensafe.com",
        hours: "Monday–Saturday · 10am – 7pm",
        facebookLink: "https://www.facebook.com/people/Carensafeindia/61593236878095/",
        instagramLink: "https://www.instagram.com/carensafe_india/",
        youtubeLink: "https://www.youtube.com/@carensafeindia-f8h",
      },
    },
    announcement: {
      label: "Bar at the very top",
      hint: "Leave the text empty to show the current delivery offer from Settings.",
      value: { visible: true, text: "" },
    },
    menu: {
      label: "Menu names",
      value: { home: "Home", shop: "Shop", about: "Our Story", health: "Menstrual Health", discover: "Discover", contact: "Contact" },
    },
    footer: {
      label: "Footer",
      value: {
        tagline: "Pads in three honest lengths, a family pack and a razor. Made in India, sent from Alappuzha.",
        exploreTitle: "Explore",
        policiesTitle: "Good to know",
        partnersLink: "Partner programme",
        copyright: "Care N Safe. All rights reserved.",
        payments: "Pay by UPI, card or net banking",
      },
    },
    login: {
      label: "Log in",
      hint: "The picture shows on computers only.",
      value: {
        title: "Welcome back",
        image: "/brand/belief-woman.webp",
        imageDescription: "A woman in a cream suit in front of soft pink fabric",
      },
    },
    signup: {
      label: "Sign up",
      hint: "The picture shows on computers only.",
      value: {
        title: "Create your account",
        image: "/brand/life-travel.webp",
        imageDescription: "A woman on a train, looking out at green hills",
      },
    },
    emptyCart: {
      label: "Empty cart",
      value: { title: "Your cart is having a quiet day", text: "Add a pack or two and it’ll perk right up.", button: "Go to the shop", image: "/brand/shop/pack-normal.webp" },
    },
    emptyWishlist: {
      label: "Empty wishlist",
      value: { title: "Nothing saved yet", text: "Tap the heart on any pack and you’ll find it here next time.", button: "Look around", image: "/brand/shop/pack-medium.webp" },
    },
    notFound: {
      label: "Page not found",
      value: { title: "This page wandered off", text: "The link may be old or mistyped. Everything else is where you left it.", shopButton: "Go to the shop", homeButton: "Back home", image: "/brand/shop/pack-heavy.webp" },
    },
  },
};
