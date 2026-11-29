# Gacha Value Tracker

A single-page tool that works out what a gacha pull really costs, and where and how it is cheapest to buy one.

Covers Zenless Zone Zero, Genshin Impact, Honkai: Star Rail and Wuthering Waves.

## What it does

- **Regional prices** — each store's fixed local price converted to US dollars at today's exchange rate, plus the exchange fee your card or PayPal adds, ranked by what you actually pay.
- **Buying from** — pick any store and every other tab recalculates on its prices: local price ÷ today's rate × (1 + exchange fee).
- **Cost per pull** — every top-up pack, the monthly pass and the battle pass, ranked by dollars per pull.
- **Spending planner** — the mix of purchases that gets the most pulls for a budget, or the cheapest way to reach a pull target (a knapsack over the store's price ladder).
- **What a 5★ costs** — average and worst-case cost of a featured unit at each buying rate.

## The finance side

The page ranks stores by price, because regional price gaps (10 to 25%) dwarf what exchange-rate timing can add (typically 1 to 3% a month). Timing is shown as context only. With S as units of local currency per US dollar:

| Measure | Formula |
|---|---|
| Dollar cost | local price ÷ S × (1 + exchange fee) |
| Break-even fee | US price ÷ foreign price in dollars − 1: the largest exchange fee that still leaves the store no dearer than the US |
| Realised volatility | standard deviation of daily log returns over 60 days × √252 |
| Typical 1-month swing | volatility × √(21 ÷ 252), shown in dollars |
| Chance of cheaper | P(cost at least x% lower after n days) = 1 − Φ(k ÷ σ), with k = −ln(1 − x) and σ = volatility × √(n ÷ 252); the chance of touching that price along the way is twice that (reflection principle) |
| Z-score | (ln S − 90-day mean of ln S) ÷ 90-day standard deviation |

"Chance of cheaper" assumes the exchange rate is a random walk with no drift, the honest baseline for a few weeks ahead. It puts a number on the choice between a certain saving today and an uncertain extra gain from waiting. Nothing here is a forecast.

The 12-month line and "above year's low" apply today's store price to past exchange rates, so they are a what-if and not a record of past store prices.

## Where the data comes from

- **PC shop prices** for the three HoYoverse games are the prices shown on HoYoverse's own web top-up shop, in each currency it sells in. Currencies it does not sell in are charged in US dollars and are listed as such.
- **App Store prices** are the in-app purchase prices shown on each country's public App Store page. That page lists only an app's most popular purchases, so some packs are missing for some countries; gaps are left as gaps and never estimated.
- **Exchange rates** are fetched by your browser from the free [Frankfurter](https://frankfurter.dev) API (European Central Bank daily reference rates), with a second free feed for a few currencies it does not carry. Reference rates are indicative: observed PayPal conversions came out about 4.5% above them, which is where that preset comes from.
- **Pull rates, pity and pass rewards** are built into the page and can be edited there. Two battle pass reward counts are unconfirmed and tagged "check in-game".

The price files (`prices.json`, `prices-appstore.json`) are refreshed by a private, automated process: weekly for the PC shop, and a few App Store pages a day so a full pass takes about two weeks. Each file carries the date it was last collected, and App Store rows carry their own. That process is deliberately slow, stops on any error instead of retrying, and backs off for a day if a store rate-limits it. Its code is not published here, so that copies of this repository do not multiply automated requests to those stores.

VAT rates used for the "markup, VAT removed" column are approximate. Totals at checkout can differ from the estimates here.

## Running it

Serve the folder with any static server (for example `python -m http.server`) and open `index.html`. There is no build step and no dependencies. Opened straight from disk, the page cannot load the price files and falls back to a smaller built-in table.

This repository is generated from a private source repository. Changes made here directly will be overwritten by the next update.

## Licence

The code is released under the [MIT licence](LICENSE). Game names, prices and trademarks belong to their owners.

## Notes

This is a fan-made price comparison. It is not affiliated with or endorsed by HoYoverse, Kuro Games, Apple or PayPal. Buying from another region's store usually needs a local payment method and can break a game's terms of service; this is a comparison, not a how-to.
