// "Arjun's first ₹1 lakh" (/try): configs for the figures it reuses from the
// courses. Everything about Kulhad Co.* is made up. The candle is 22 August in
// the Kulhad* daily series (livechart/chartData.js): open ₹81.4, high ₹81.7,
// low ₹76.5, close ₹77. It's the busiest day of the window the reader sees
// (1 Aug to 19 Sep), not of the whole year. Checked in tryStory.test.js.
export const TRY_WINDOW = { from: 152, until: 187 };
export const TRY_DAY = "2025-08-22";

export const TRY_CHAT = {
  group: "College gang",
  messages: [
    { who: "A friend", text: "Guys. Kulhad*. Are you seeing this??" },
    { who: "Another friend", text: "It went crazy busy in August" },
    { who: "A friend", text: "Everyone wants in. Arjun bro, you're missing out" },
  ],
  replies: { in: "I'm in. How do I buy?", look: "Let me look first." },
  muted: "Arjun muted this group",
  notes: { wait: "What does Arjun type? Pick in the story.", in: "Three thumbs up in two seconds.", look: "Someone replies: \"ok professor\".", mute: "The phone goes quiet. The question doesn't." },
  chart: {
    steps: [{
      series: "kulhad", type: "line", ...TRY_WINDOW, show: { volume: true },
      callouts: [{ at: "volume", text: "Volume: how busy each day was" }],
      note: "Kulhad Co.*, 1 August to 19 September.",
    }],
  },
};

export const TRY_CANDLE = {
  ticks: [81.4, 81.7, 81.2, 80.6, 80.9, 80.1, 79.4, 79.8, 79, 78.3, 78.7, 77.9, 77.2, 77.6, 76.9, 76.5, 76.8, 77.3, 77.1, 77],
  scale: { lo: 75, hi: 84, grid: [76, 78, 80, 82] },
  hideColour: true,
  open: 80,
  closes: [77, 80, 82],
  notes: ["22 August, moment by moment*.", "Opened ₹81.4, closed ₹77*.", "Opened at ₹80*. Tap a closing price and watch the colour."],
  texts: {
    play: "Play the day",
    again: "Play it again",
    played: "Open ₹81.4, high ₹81.7, low ₹76.5, close ₹77. A whole day in one shape.",
    guess_first: "Guess in the story, then watch it fill in.",
    green: "Red: it closed ₹4.4 below where it opened.",
    red: "Red, because it closed at ₹77, below the ₹80 it opened at. The price fell.",
    flat: "No green or red, because it closed at ₹80, right where it opened. Almost no box.",
    up: "Green, because it closed at ₹82, above the ₹80 it opened at. The price rose.",
  },
};

export const TRY_ORDERS = {
  qty: 10,
  max: 12,
  sellers: [
    { price: 70.1, qty: 5 },
    { price: 70.3, qty: 8 },
    { price: 70.6, qty: 10 },
  ],
  buyers: [
    { price: 70, qty: 12 },
    { price: 69.9, qty: 6 },
  ],
  limitGuess: 69.9,
  limit: { min: 69.8, max: 70.7, step: 0.1, start: 70.1 },
  notes: ["Sellers' line for Kulhad*, cheapest first.", "A limit order at ₹69.90*."],
  texts: {
    send: "Buy 10 at the market",
    again: "Send it again",
    filled: "5 at ₹70.10 and 5 at ₹70.30: ₹70.20 each on average. The cheapest seller ran out, so he moved to the next.",
    guess_first: "Guess in the story first, then send it.",
    sendLimit: "Send limit order at ₹69.90",
    waiting: "It joins the buyers' line. No seller came down to ₹69.90 today, so it expires when the market closes. Arjun paid nothing, and got nothing.",
  },
};

export const TRY_INBOX = {
  messages: [
    { id: "m1", from: "Stock Guru Prime*", text: "Guaranteed 30% every month!", scam: true, tell: "guarantee" },
    { id: "m2", from: "Arjun's bank", text: "Your statement for August is ready in the app.", scam: false, tell: "ok" },
    { id: "m3", from: "Video ad", text: "A film star says: \"This app changed my life.\"", scam: true, tell: "famous" },
    { id: "m4", from: "Stock Guru Prime*", text: "Only 2 seats left. Join in 10 minutes!", scam: true, tell: "hurry" },
    { id: "m5", from: "Practice app", text: "Your practice order expired. No money was used.", scam: false, tell: "ok" },
    { id: "m6", from: "Stock Guru Prime*", text: "Send the ₹5,000 fee to guruji@okpay*", scam: true, tell: "person" },
  ],
  tells: [
    { id: "guarantee", label: "Guaranteed high returns" },
    { id: "hurry", label: "A hurry" },
    { id: "famous", label: "Borrowed trust" },
    { id: "person", label: "Pay a person, not a firm" },
  ],
  why: {
    guarantee: "Nothing that earns that much comes with a guarantee.",
    famous: "A famous face is borrowed trust, and videos can be faked.",
    hurry: "A countdown is there to stop him thinking.",
    person: "The money goes to a person's UPI ID, not a registered firm.",
    ok: "Routine. It asks him for nothing.",
  },
  screenshot: [0],
  notes: ["Tap a message, then stamp it.", "The four tricks."],
  texts: {
    pick: "Tap a message, then stamp it.",
    red: "Red flag",
    ok: "Looks OK",
    right: "Right.",
    wrong: "Look again.",
    guess_first: "Guess in the story, then see the count.",
    tells_out: "The guarantee is the clearest giveaway. A fee paid to someone's personal UPI ID is reason enough to walk away too.",
  },
};
