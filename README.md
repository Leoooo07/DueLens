# DueLens

[**Try the live example**](https://hemantlabs.github.io/DueLens/DueLens.html) · [Test results](https://github.com/hemantlabs/DueLens/actions/workflows/check.yml)

Filter overdue customers for North Kite. One customer has three invoices worth ₹48,100.

![Sample view of DueLens](./preview.jpg)

**Which customers have the oldest unpaid balances?** Export an accounts receivable ageing report with one row per customer. See what is current and how much is 1–15, 16–30, 31–60, 61–90 or 91+ days overdue.

[**Download DueLens.html**](https://github.com/hemantlabs/DueLens/releases/latest/download/DueLens.html) · [Release notes](https://github.com/hemantlabs/DueLens/releases/latest) · [Source ZIP](https://github.com/hemantlabs/DueLens/archive/refs/heads/main.zip) · [Give feedback](https://github.com/hemantlabs/DueLens/issues/new?template=feedback.yml)

Open the downloaded HTML file in a desktop browser. It starts with fictional records and runs offline. The source ZIP includes the tests.

## Stress-test a collection target

Open the [live planner](https://hemantlabs.github.io/DueLens/DueLens.html#target) with the ₹50,000 target. North Kite can cover ₹48,100 and Sandstone the final ₹1,900. If North Kite slips, even collecting every other overdue invoice leaves ₹28,599.60 uncovered.

The planner groups filtered overdue invoices by customer and takes the largest balances first. This minimises contacts when every rupee is collectible and partial payments are allowed. The alternative removes the largest customer entirely. These are collection requests, not predicted receipts. Use the live page or main branch for this feature.

## Try the example

1. The example opens with eight invoices as of **30 June 2026**. Open balances total **₹82,420.40**, including **₹69,500.40** overdue.
2. Select **All overdue** and switch the view to **Customers**. North Kite comes first with three overdue invoices totalling ₹48,100.
3. Choose **Export view with age bands**. In the CSV, find North Kite and check how the three amounts add up.

| Current | 1–15 days | 16–30 days | 31–60 days | 61–90 days | 91+ days | Open |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ₹0 | ₹0 | ₹24,200 | ₹5,600 | ₹18,300 | ₹0 | **₹48,100** |

The customer CSV keeps its original six columns and adds six INR amounts in age order. The amounts sum to `open_inr`. All except `current_inr` sum to `overdue_inr`. Search and age filters apply before grouping across all pages. Select **All ages** and clear the search to include every balance.

To see whether a late payment could leave you short, switch to **Invoices**, choose **Export view** and [import the CSV into BufferDays](https://github.com/hemantlabs/BufferDays#bring-receivables-from-duelens). Set a collection date for overdue invoices. [Explore all six tools](https://hemantlabs.github.io/hemantlabs/) · [GitHub profile](https://github.com/hemantlabs).

## Use your own data

Use **Example CSV** to download a template. Save your input as UTF-8 CSV with a comma separator and one header row.

```csv
id,customer,due,open_inr
IN-215,Sea Glass,2026-06-22,7250.40
IN-216,North Kite,12/06/2026,"24,200.00"
```

Choose the source file, select the **As of** date for your snapshot, then click **Load CSV**. For partially paid invoices, use the remaining amount. Each invoice ID must be unique. Use distinct customer names for unrelated accounts. For grouping, names are compared without case or extra whitespace.

Selecting a new CSV pauses exports and date updates while the previous report stays visible. If loading fails, choose a corrected file and click **Load CSV**, or select **Keep current report** to discard the selection and restore the applied date. Your current filters stay in place when you keep the report.

Age is the number of calendar days after the due date. A balance due today is current. The remaining groups cover days 1–15, 16–30, 31–60, 61–90 and 91 onward. The over-60 total is part of overdue balances.

Use **Update current report** to explore how the same balances age on another date. The tool cannot reconstruct payments or historical positions from a single snapshot. Reload the matching open-items file for a historical report.

## File limits and privacy

- Use YYYY-MM-DD or DD/MM/YYYY and enter INR amounts with at most two decimals. Quote amounts containing commas. Money is calculated in integer paise.
- Each file supports up to 5 MB, 20,000 records and 100 columns. Individual amounts can be up to ₹100 crore in magnitude.
- Headline totals describe the full file. **Export view** includes every page of the filtered view. Import IDs as text in your spreadsheet to keep leading zeros.
- Clear the report or close the tab when finished. Your local input and downloaded files remain on disk. Keep private files outside the repository.

## Contribute

[Resolved example · Accessible result counts](https://github.com/hemantlabs/DueLens/issues/1) · [Contribution guide](./CONTRIBUTING.md)

Run `node --test test.cjs` using Node.js 24 or newer. The tests use the embedded engine and a minimal DOM to exercise the page controls.

Built with AI assistance. CSV and INR helpers are adapted from [PaisePair](https://github.com/hemantlabs/PaisePair). [MIT license](./LICENSE)
