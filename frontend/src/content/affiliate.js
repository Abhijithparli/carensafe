// Original texts of the partner programme page. Admin › Website editor saves changes on top of these.
export const AFFILIATE = {
  id: "affiliate",
  label: "Partner programme",
  path: "/affiliate",
  sections: {
    hero: {
      label: "Top of the page",
      value: {
        eyebrow: "Partner programme",
        title: "Share it. Grow it. Your way.",
        text: "Tell the people you know about Care N Safe with your own link. Keep it casual, or build a team across your town and beyond.",
      },
    },
    steps: {
      label: "How it works",
      value: {
        visible: true,
        title: "How it works",
        items: [
          { title: "Talk to us", text: "Send a message or call. We’ll explain the terms and set up your partner account." },
          { title: "Get your link", text: "You receive a personal link and code to share on WhatsApp, in person or anywhere else." },
          { title: "Follow along", text: "Your dashboard shows your team, orders from your link and the rewards you’ve earned." },
        ],
      },
    },
    roles: {
      label: "Partner roles",
      value: {
        title: "Four roles, one ladder",
        items: [
          { title: "Promoter", text: "You recommend, your circle orders.", points: ["Your own link and code", "Rewards in your wallet", "Personal dashboard"] },
          { title: "Area Manager", text: "You look after promoters near you.", points: ["Everything a promoter has", "A local team", "Team overview"] },
          { title: "Regional Manager", text: "You connect several areas.", points: ["Wider network", "Dashboards for your members", "Team rewards"] },
          { title: "Zonal Manager", text: "You guide managers across a zone.", points: ["Whole-zone view", "Mentor other managers", "Team rewards"] },
        ],
        button: "I’m interested",
        note: "Rewards depend on your role and on the terms agreed when you join. We don’t promise a fixed income.",
      },
    },
    login: {
      label: "Partner login strip",
      value: {
        guestText: "Partnering with us already? Your team and rewards are waiting in your account.",
        partnerText: "You’re a partner. Your team and rewards are in your profile.",
        guestButton: "Log in",
        memberButton: "Open my profile",
      },
    },
  },
};
