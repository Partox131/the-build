// ============================================================
//  GAME CONTENT — edit this file to change questions.
//  Round order here is the order they are played.
// ============================================================
window.GAME = {
  title: "The Dumbest Question of All Time",
  team: "Performance Solution",

  // Everyone on the team: shown on the join screen so players tap their own photo.
  people: ["Alina", "Alyse", "Amir", "Brad", "Brianna", "Jenee", "Jon", "Jonathan", "Joseph", "Kelsey", "Madeline", "Mia", "Terry", "Veronica", "Yasmine"],

  // Names used as wrong answers in "Who Asked It?" (people who have hosted).
  decoys: ["Alina", "Alyse", "Amir", "Brianna", "Jenee", "Jon", "Jonathan", "Joseph", "Madeline", "Mia", "Terry", "Yasmine"],

  // Profile photos shown on Who Asked It? answers
  photos: {"Alina": "photos/alina.jpg", "Alyse": "photos/alyse.jpg", "Amir": "photos/amir.jpg", "Brad": "photos/brad.jpg", "Brianna": "photos/brianna.jpg", "Jenee": "photos/jenee.jpg", "Jon": "photos/jon.jpg", "Jonathan": "photos/jonathan.jpg", "Joseph": "photos/joseph.jpg", "Kelsey": "photos/kelsey.jpg", "Madeline": "photos/madeline.jpg", "Mia": "photos/mia.jpg", "Terry": "photos/terry.jpg", "Veronica": "photos/veronica.jpg", "Yasmine": "photos/yasmine.jpg"},

  rounds: [
    {
      type: "whoasked",
      title: "Who Asked It?",
      blurb: "A dumb question from this year appears. Pick who asked it. Faster correct answers score more.",
      items: [
        { q: "What’s something you loved doing as a kid that you still do today, have rediscovered as an adult, or would love to bring back?", asker: "Madeline" },
        { q: "What’s something completely random you’re surprisingly good at?", asker: "Jenee" },
        { q: "If you could completely wipe one specific movie, book, or video game from your memory just to experience it for the first time again, what are you erasing?", asker: "Yasmine" },
        { q: "What was your favorite or least favorite Halloween costume as a kid?", asker: "Brianna" },
        { q: "What is the most interesting tab you have open on your browser? And/or how many tabs do you have open right now?", asker: "Terry" }
      ]
    },
    {
      type: "majority",
      title: "Majority Rules",
      blurb: "Don't answer for you. Answer what you think MOST of the team will pick. Match the crowd, get the points.",
      items: [
        { q: "Pick one superpower.", options: ["Teleportation", "Invisibility", "Flying", "Reading minds", "Pausing time"] },
        { q: "One drink for the rest of your life.", options: ["Coffee", "Water", "Tea", "Beer or wine", "Soda"] }
      ]
    },
    {
      type: "finish",
      title: "Finish the Dumb Question",
      blurb: "Write the funniest ending. Then everyone votes. Points for every vote you get.",
      items: [
        { q: "If our team were a retail store, it would be…" },
        { q: "The real reason self-checkout says “unexpected item in bagging area” is…" }
      ]
    },
    {
      type: "wyr",
      title: "Retail Would You Rather",
      blurb: "Pick a side. Everyone gets points, and the brave minority gets a bonus.",
      items: [
        { q: "Would you rather…", options: ["Work Black Friday doorbusters at 5 AM", "Work the Boxing Day returns desk"] },
        { q: "Would you rather…", options: ["Only shop at a dollar store forever", "Only shop at a gas station forever"] },
        { q: "Would you rather…", options: ["Every meeting is a 2-hour workshop", "Every email needs a slide deck"] }
      ]
    },
    {
      type: "price",
      title: "The Price Is Wrong",
      blurb: "Guess the price. Watch the currency: the first one is in US dollars, the second in Canadian dollars. Closest guesses win big.",
      items: [
        { q: "A Costco hot dog and soda combo (US dollars)", answer: 1.50, cur: "USD", note: "Unchanged since 1985." },
        { q: "A McDonald’s Junior Chicken (Canadian dollars)", answer: 3.19, cur: "CAD", note: "Prices vary by store. Most Ontario counters charge about CA$2.89 to $3.49." }
      ]
    },
    {
      type: "slider",
      title: "Hot Take Slider",
      blurb: "Slide from 0 (hard disagree) to 100 (fully agree). Score by landing close to the team average.",
      items: [
        { q: "Pineapple belongs on pizza." },
        { q: "Self-checkout is better than a cashier." },
        { q: "Christmas music can start on November 1." }
      ]
    },
    {
      type: "bet",
      title: "Bet It All",
      blurb: "Wager some or all of your points before you see the question. Right doubles down, wrong loses it.",
      items: [
        { q: "When was P+ Priority Product released?", options: ["15th of August", "25th of August", "15th of September", "25th of September"], answer: 2 }
      ]
    },
    {
      type: "crown",
      title: "The Dumbest Question of 2026",
      blurb: "The grand finale. Together we crown this year's dumbest question. Vote with the team and earn double points.",
      items: [
        { q: "Which one is the Dumbest Question of 2026?" }   // options filled in below from Who Asked It?
      ]
    }
  ]
};

// The finale's choices are this year's questions from Who Asked It?
(() => {
  const GAME = window.GAME;
  const wa = GAME.rounds.find(r => r.type === "whoasked"), cr = GAME.rounds.find(r => r.type === "crown");
  if (wa && cr) { cr.items[0].options = wa.items.map(i => i.q); cr.items[0].askers = wa.items.map(i => i.asker); }
})();
