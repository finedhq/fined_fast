"""Day 10 · Stock Market Basics (Thu 10 Dec). Spec: Days 8 to 14 doc, Day 10 tab.

OLD TEXT, NOT USED: replaced on 7 Dec by the JSON file
tests/course_safety/fixtures/winterarc_day10_v2_cards.json (see build.py).
"""
from cards import chapter, check, completion, day, g, hero, step

CARDS = day([
    hero(
        10, "wa-d10-hero", "Stock Market Basics",
        "You just started a company.",
        "Slice it, sell a piece, list it, and see what the Nifty and Sensex really measure.",
        "12 min", "poll_share_price",
        "A share costs ₹2,000. Another costs ₹200. Which company is bigger?",
        [("expensive", "The ₹2,000 one"), ("cheap", "The ₹200 one"), ("cant_tell", "Can't tell from the price")],
        "Chapter 1 answers this.",
    ),
    chapter("wa-d10-ch1-slice", "Slice the company", "Chapter 1", "share_slicer_wa10", "Chai Point Co.", [
        step("s1-1", "Founder", "Your company is worth ₹10 crore.",
             "You run Chai Point Co. (fictional). An investor values it at ₹10 crore. To let others own a part, you divide it into [[share]]s. Pick how many slices.",
             glossary=[g("share", "One equal slice of ownership in a company.")]),
        step("s1-2", "Raise money", "Sell new slices to open 50 shops.",
             "You need ₹2 crore. With 10 lakh shares at ₹100, you create 2 lakh new shares and sell them to investors. Watch where the money goes and what happens to your slice."),
        step("s1-3", "Guess first", "₹2,000 vs ₹200 a share. Which is bigger?",
             "Company A's share is ₹2,000. Company B's is ₹200. Guess, then see the share counts and each company's [[market cap]].",
             glossary=[g("market cap", "Share price × number of shares; what the market values the whole company at.")],
             guess=("Which company is bigger?", [
                 ("a", "A", "The pricier share belonged to the smaller company. Price per share alone tells you very little.", False),
                 ("b", "B", "B turns out bigger, but you could only know that once you saw the share counts.", False),
                 ("cant", "Can't tell yet", "Exactly. You need the number of shares too.", True),
             ])),
        step("s1-4", "Where they trade", "Two big marketplaces.",
             "India's two main stock exchanges are the NSE and the BSE, both regulated by SEBI (Day 7). Listed shares are bought and sold there through a broker, and they sit in a demat account. Day 25 shows how a trade works."),
    ]),
    chapter("wa-d10-ch2-ipo", "The IPO lottery", "Chapter 2", "ipo_drum_wa10", "Volt Scooters lists", [
        step("s2-1", "Two lanes", "Whose pocket does your money go to?",
             "In an [[IPO]], you buy new shares in the [[primary market]] and the money goes to the company. After listing, you buy in the [[secondary market]] from another investor. Flip the lane.",
             glossary=[g("IPO", "A company's first sale of shares to the public."),
                       g("primary market", "Where a company sells new shares and gets the money."),
                       g("secondary market", "Where investors buy and sell existing shares among themselves.")]),
        step("s2-2", "Apply", "Volt Scooters' IPO is the talk of college.",
             "Retail investors apply in [[lot]]s, a fixed bundle of shares. This IPO's retail part has 10,000 lots. 1,50,000 people apply. Pick 1 lot or 5, then apply.",
             glossary=[g("lot", "The minimum bundle of shares you can apply for in an IPO.")]),
        step("s2-3", "The draw", "15 people, 1 lot.",
             "When the retail part is heavily oversubscribed, SEBI's rules aim to give one minimum lot to as many applicants as possible, chosen by a computerised lottery. Applying for more lots doesn't add more lottery tickets. Spin the drum."),
        step("s2-4", "Listing day", "The price is set by buyers and sellers now.",
             "Once listed, the price moves with every trade between investors. The listing price isn't the IPO price. It can open higher or lower."),
    ]),
    chapter("wa-d10-ch3-index", "What the index measures", "Chapter 3", "index_builder_wa10", "The FinEd Five (a made-up index)", [
        step("s3-1", "Meet the index", "Five companies, one number.",
             "The made-up FinEd Five is an [[index]] of five fictional companies. Bigger companies get bigger weights. It starts at 1,000.",
             glossary=[g("index", "A number that tracks the combined value of a set of companies.")]),
        step("s3-2", "Guess first", "Kisan jumps 20%. Big Bank slips 5%.",
             "Kisan Seeds is 8% of the index. Big Bank is 40%. What happens to the FinEd Five?",
             guess=("What does the index do?", [
                 ("up", "Index up", "A 20% jump sounds bigger, but Kisan is 8% of the index (adds 16 points) and Big Bank is 40% (takes away 20 points).", False),
                 ("down", "Index down", "Right. Weight beats the size of the move here.", True),
                 ("same", "No change", "It moves: Kisan adds 16 points, Big Bank takes away 20, so it ends at 996.", False),
             ])),
        step("s3-3", "Your turn", "Move the market.",
             "Move any company's price up or down, 5% at a time, and watch the points each one adds. Side quest: get the FinEd Five to exactly 1,050."),
        step("s3-4", "The real ones", "Nifty 50 and Sensex.",
             "The Nifty 50 tracks 50 large companies on the NSE. The Sensex tracks 30 on the BSE. Both weight companies by **free-float market cap**: only the shares available for public trading count, not those held by promoters. Flip the toggle."),
    ]),
    check("wa-d10-check1-market-cap", 1, "Green Cart (fictional) has 5 crore shares at ₹80 each. What is its market cap?", [
        ("a", "₹5 crore", False),
        ("b", "₹80 crore", False),
        ("c", "₹400 crore", True),
        ("d", "₹4,000 crore", False),
    ], "5 crore shares × ₹80 = ₹400 crore."),
    check("wa-d10-check2-secondary", 2, "A year after its IPO, Kabir buys 10 shares of a listed company on the NSE. Where does his money go?", [
        ("a", "To the investor who sold him those shares", True),
        ("b", "To the company, to help it grow the business", False),
        ("c", "To the stock exchange, which holds it as a deposit", False),
        ("d", "To SEBI, which passes it on to the company", False),
    ], "After listing, trades happen between investors in the secondary market. The company got money only when it sold new shares."),
    check("wa-d10-check3-index", 3, "What does the Nifty 50 track?", [
        ("a", "Every company listed in India, each one given an equal weight", False),
        ("b", "The 50 most-traded shares on the BSE, ranked by daily volume", False),
        ("c", "The 50 cheapest shares on the NSE, refreshed at the start of each month", False),
        ("d", "50 large NSE companies, weighted by free-float market cap", True),
    ], "The Nifty 50 covers 50 large NSE companies weighted by free-float market cap. The Sensex covers 30 on the BSE."),
    completion(
        "wa-d10-done", 10, "You know what a share is, how an IPO allots, and what the index measures.", "Ticker card",
        [
            "A share is a slice of a company. Market cap (price × shares) tells you its size; price alone doesn't.",
            "In an IPO, money goes to the company. When retail demand is heavily oversubscribed, one minimum lot is allotted by lottery, so more lots don't mean more chances.",
            "The Nifty 50 (50 NSE companies) and Sensex (30 BSE companies) are weighted by free-float market cap, so big companies move them most.",
        ],
        {
            "expensive": "You picked the ₹2,000 share. It turned out to be the smaller company.",
            "cheap": "You picked the ₹200 share. Right in our example, but only once share counts were known.",
            "cant_tell": "You said you can't tell. Exactly: you need market cap.",
        },
        ("Day 11: Mutual Funds", "What happens when thousands of people pool money and hire a manager."),
        "Check today's Nifty 50 and Sensex levels in any news app. Just read them. Don't trade.",
        "wa10",
    ),
])
