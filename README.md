# DueLens

**Which customers have the oldest unpaid balances?** Group outstanding INR invoices by age or customer. Choose an ageing date, narrow the list to overdue balances and export a follow-up sheet.

[**Download DueLens.html**](https://github.com/Leoooo07/DueLens/releases/download/v0.1.0/DueLens.html) · [Release notes](https://github.com/Leoooo07/DueLens/releases/tag/v0.1.0) · [Source ZIP](https://github.com/Leoooo07/DueLens/archive/refs/heads/main.zip) · [Give feedback](https://github.com/Leoooo07/DueLens/issues/new?template=feedback.yml)

Open the downloaded HTML file in a desktop browser. It starts with fictional records and runs offline. The source ZIP includes the tests.

## Try the example

1. The example opens with eight invoices as of **30 June 2026**. Open balances total **₹82,420.40**, including **₹69,500.40** overdue.
2. Select **All overdue** and switch the view to **Customers**. North Kite comes first with three overdue invoices totalling ₹48,100.
3. Select **91+ days** to isolate the ₹11,700 balance. Choose **Export view** to save those results. Select the age band again to clear it.

To see whether a late payment could leave you short, switch to **Invoices**, choose **Export view** and [import the CSV into BufferDays](https://github.com/Leoooo07/BufferDays#bring-receivables-from-duelens). Set a collection date for overdue invoices. [Explore all five finance tools](https://github.com/Leoooo07).

## Use your own data

Use **Example CSV** to download a template. Save your input as UTF-8 CSV with a comma separator and one header row.

```csv
id,customer,due,open_inr
IN-215,Sea Glass,2026-06-22,7250.40
IN-216,North Kite,12/06/2026,"24,200.00"
```

Choose the source file, select the **As of** date for your snapshot, then click **Load CSV**. For partially paid invoices, use the remaining amount. Each invoice ID must be unique. Use distinct customer names for unrelated accounts. For grouping, names are compared without case or extra whitespace.

Age is the number of calendar days after the due date. A balance due today is current. The remaining groups cover days 1–15, 16–30, 31–60, 61–90 and 91 onward. The over-60 total is part of overdue balances.

Use **Update current report** to explore how the same balances age on another date. The tool cannot reconstruct payments or historical positions from a single snapshot. Reload the matching open-items file for a historical report.

## File limits and privacy

- Use YYYY-MM-DD or DD/MM/YYYY and enter INR amounts with at most two decimals. Quote amounts containing commas. Money is calculated in integer paise.
- Each file supports up to 5 MB, 20,000 records and 100 columns. Individual amounts can be up to ₹100 crore in magnitude.
- Headline totals describe the full file. **Export view** includes every page of the filtered view. Import IDs as text in your spreadsheet to keep leading zeros.
- Clear the report or close the tab when finished. Your local input and downloaded files remain on disk. Keep private files outside the repository.

## Contribute

[First contribution · Show what the result count represents](https://github.com/Leoooo07/DueLens/issues/1) · [Contribution guide](./CONTRIBUTING.md)

Run `node --test test.cjs` using Node.js 24 or newer. The tests use the embedded engine and a minimal DOM to exercise the page controls.

An export of the six ageing buckets per customer would make follow-up reviews easier. A contribution should reconcile each customer total to the detailed rows, including invoices due today.

Built with AI assistance. CSV and INR helpers are adapted from [PaisePair](https://github.com/Leoooo07/PaisePair). [MIT license](./LICENSE)
