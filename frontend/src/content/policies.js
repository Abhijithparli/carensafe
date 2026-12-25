// Original text of the policy pages, by address (/policies/<name>), in footer order. In `body`, a blank line starts a new
// paragraph and "- " starts a list line. Change `updated` with the text. Admin › Website editor saves changes on top of these.
const policy = (label, value) => ({ label, value });

export const POLICIES = {
  id: "policies",
  label: "Policies",
  path: "/policies",
  sections: {
    overview: policy("Policies page", {
      title: "The small print, in normal print",
      text: "Four short pages about buying from us, written so you can actually read them.",
    }),
    terms: policy("Terms & Conditions", {
      title: "Terms & Conditions",
      updated: "December 2026",
      sections: [
        { title: "Using this website", body: "By browsing or ordering on this website you agree to these terms. If you don’t agree with them, please don’t use the site. In these terms, “we” and “us” mean Care N Safe and “you” means the person using the site or placing an order." },
        { title: "Products and prices", body: "Everything is offered while stock lasts. We may change prices and offers at any time, but never for an order you have already placed. Pictures are there to help you choose, so packaging and colours can differ slightly." },
        { title: "Your order", body: "When you place an order you’re asking to buy from us. We may accept or decline it, for example if an item has run out or a price was clearly wrong. If we decline a paid order, you get your money back. We confirm orders using the contact details in your account." },
        { title: "Your account", body: "Keep your password to yourself and your details up to date. Tell us quickly if you think someone else is using your account." },
        { title: "Our texts, pictures and name", body: "The Care N Safe name, logo, pictures and texts belong to us or are used with permission. You’re welcome to view them and share links for personal, non-commercial reasons.\n\nPlease don’t:\n\n- copy or republish them as your own\n- sell, rent or license them\n- use our logo without written permission\n- show our pages inside a frame on another website" },
        { title: "Linking to us", body: "You can link to our pages as long as the link is honest, doesn’t suggest that we endorse you, and fits the page it’s on. If we ask you to remove a link, please do so." },
        { title: "Things you send us", body: "If you send feedback or a review, it should be your own, lawful, and not harmful or misleading. You allow us to use, shorten and publish it. We may remove anything unsuitable." },
        { title: "What we can’t promise", body: "We work to keep the site correct and available, but we can’t guarantee it will always be free of mistakes or interruptions. Health pages are for general information and are not medical advice.\n\nAs far as the law allows, we’re not liable for losses that come from using the website. Nothing here limits rights or liability that the law says can’t be limited, including for fraud, or for death or injury caused by negligence." },
        { title: "Law and changes", body: "Indian law applies to these terms. We may update them, and the version on this page is the one that counts." },
      ],
    }),
    privacy: policy("Privacy Policy", {
      title: "Privacy Policy",
      updated: "December 2026",
      sections: [
        { title: "What we collect", body: "What you give us: your name, email, phone number, delivery addresses, orders and any messages you send. If you sign in with Google, we receive your name, email and profile picture.\n\nLike most websites, our servers also record technical details such as your IP address, browser type and the time of a visit.\n\nDates you enter in the cycle planner are not collected. They stay on your device." },
        { title: "Why we use it", body: "- to deliver your order and handle returns and refunds\n- to answer you when you get in touch\n- to keep accounts secure and prevent fraud\n- to understand what works on the site and improve it\n- to send offers, if you agreed to receive them\n\nWe don’t sell your personal information." },
        { title: "Who helps us", body: "Some companies process data for us, only as far as their job needs it: our payment provider (Razorpay), courier companies, hosting and image services, email delivery, sign-in with Google, and maps for finding your address. Card and UPI details go directly to the payment provider. We never see your full card number." },
        { title: "Cookies and storage", body: "We use a cookie to keep you signed in, and your browser’s storage to remember things like your cart. You can clear or block these in your browser, but signing in and shopping may then stop working." },
        { title: "Keeping it safe", body: "We use encryption, restricted access and secure sign-in to protect your information. No system is perfect, so if you notice something odd, tell us right away." },
        { title: "Your choices", body: "You can ask us to:\n\n- show you the data we hold about you\n- correct it or fill in what’s missing\n- delete it, unless the law requires us to keep it\n- limit or stop certain uses\n- hand it over in a form you can take elsewhere\n\nWrite to customercare@carensafe.com. We answer within one month. If you live outside India, you may have further rights under your local law, and we’ll respect those too." },
        { title: "Children", body: "Our shop isn’t meant for children under 13, and we don’t knowingly collect their data. If a child has given us personal details, let us know and we’ll delete them." },
        { title: "Changes", body: "If this policy changes, the new version will be posted on this page with a new date." },
      ],
    }),
    shipping: policy("Shipping Policy", {
      title: "Shipping Policy",
      updated: "December 2026",
      sections: [
        { title: "Where we deliver", body: "All over India, through courier partners." },
        { title: "What it costs", body: "Your cart shows the delivery charge, or that delivery is free, before you pay. Combo packs always ship free." },
        { title: "How long it takes", body: "We prepare your order after payment is confirmed, on the same or next working day where possible. After that, allow about:\n\n- 4 to 7 days within Kerala\n- 10 to 15 days for other states\n\nBusy periods and holidays can add a few days. If there is a serious delay, we’ll email you." },
        { title: "Following your order", body: "Once it’s on the way, open Track My Order in your account to see where it is." },
        { title: "Check your address", body: "Please read your address once more before paying. Spotted a mistake? Call or write immediately and we’ll try to fix it before dispatch. If a parcel comes back to us because the address was wrong, we may charge a restocking fee." },
        { title: "Marked delivered, but not there?", body: "Ask family, neighbours or the security desk first, then tell us. We’ll check with the courier. Once a courier has confirmed delivery to the address you gave, we can’t take responsibility for a lost or stolen parcel, and you may need to report it to the police." },
        { title: "Out of stock", body: "If part of your order is unavailable, we wait and send everything together once it’s back. Prefer not to wait? Contact us." },
        { title: "Questions", body: "Call 70128 18200 or write to customercare@carensafe.com." },
      ],
    }),
    returns: policy("Returns & Refund Policy", {
      title: "Returns & Refunds",
      updated: "December 2026",
      sections: [
        { title: "The short version", body: "Unopened packs can come back within 7 days of delivery. Pads and razors are personal products, so we can’t accept opened packs unless they arrived damaged, faulty or wrong." },
        { title: "Damaged, faulty or wrong item", body: "Tell us within 48 hours if you can, and no later than 7 days after delivery. It helps if you:\n\n- take clear photos of the product and the parcel\n- keep the original packaging\n- have your order number ready\n- describe in a line or two what’s wrong" },
        { title: "Changed your mind", body: "You can cancel or return within 7 days of delivery, without giving a reason, if the pack is sealed and in its original packaging. We can’t take back:\n\n- opened or unsealed packs\n- products made or personalised for you\n- items bought in a sale" },
        { title: "How to start", body: "Request a return from the order in your account, email customercare@carensafe.com or call 70128 18200." },
        { title: "Sending it back", body: "Our return address is Carensafe, First Floor, 12/267, Aiswarya, Near LMC, Pazhaveedu, Alappuzha, Kerala 688009.\n\nIf you changed your mind, you pay for the return and carry the risk on the way, so use a service with tracking. We can only refund what reaches us, or what you can show was delivered to us." },
        { title: "Your refund", body: "Once we’ve approved the return, refunds normally take 5 to 7 business days, and never more than 14 days after we receive the goods. The money goes to your Care N Safe wallet or back to the way you paid. We don’t charge a fee for refunds." },
        { title: "Gifts", body: "Was it marked as a gift and sent to you? You’ll receive a gift credit for its value. Otherwise the refund goes to the person who ordered it." },
      ],
    }),
  },
};

export const POLICY_SLUGS = Object.keys(POLICIES.sections).filter((name) => name !== "overview");
