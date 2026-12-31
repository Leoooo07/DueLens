# Contributing to DueLens

## Make a first contribution

**Try the sample.** [Download DueLens.html](https://github.com/hemantlabs/DueLens/releases/latest/download/DueLens.html) and check North Kite’s three overdue invoices and the ₹48,100 customer total. [Share feedback](https://github.com/hemantlabs/DueLens/issues/new?template=feedback.yml) if a step is confusing or the figures differ. You can help without writing code.

**Worked example.** [Show what the result count represents](https://github.com/hemantlabs/DueLens/issues/1) is resolved. Read its reproduction steps alongside the regression tests in `test.cjs`. Check [open issues](https://github.com/hemantlabs/DueLens/issues) and [pull requests](https://github.com/hemantlabs/DueLens/pulls) for current work before starting.

1. Fork the repository and create a branch from `main` in your fork.
2. Open `DueLens.html` locally to reproduce the behaviour. For code changes, add a focused case to `test.cjs` and run `node --test test.cjs` with Node.js 24 or newer.
3. Open a pull request against `hemantlabs/DueLens` on `main`. Link the issue and show how to check the result with fictional data. Documentation corrections can include a manual check instead.

## Report a problem

Share the smallest fictional CSV that reproduces the problem, your ageing date and filters, the expected and actual results and the browser version.

Please keep bank statements, invoices, personal details, credentials and real identifiers out of public comments, commits and screenshots.

## Project checks

Keep calculation functions in the embedded `engine` script inside `DueLens.html`. Render imported fields as text and keep the tool usable offline.

For interface changes, try the README example and a fictional file. Check invalid input, filters, export and reset. Verify keyboard navigation and narrow screens.
