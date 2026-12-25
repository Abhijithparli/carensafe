// Original texts of the contact page. Admin › Website editor saves changes on top of these.
export const CONTACT = {
  id: "contact",
  label: "Contact",
  path: "/contact",
  sections: {
    hero: {
      label: "Top of the page",
      value: { title: "Talk to a human.", text: "Order trouble, a question you’d rather not ask in a shop, or an idea for us. All welcome." },
    },
    details: {
      label: "Names of the contact cards",
      value: { address: "Find us", phone: "Call us", phone2: "Or this number", email: "Write to us", hours: "We’re in", social: "Follow along" },
    },
    form: {
      label: "Message form",
      value: { title: "Leave a message", text: "We read every one and normally answer by the next working day.", trackLink: "Just checking on an order? Track it" },
    },
  },
};
