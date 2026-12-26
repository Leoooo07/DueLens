# Contributing to DueLens

## Make a first contribution

**Try the sample.** [Download DueLens.html](https://github.com/Leoooo07/DueLens/releases/download/v0.1.0/DueLens.html) and check North Kite’s three overdue invoices and the ₹48,100 customer total. [Share feedback](https://github.com/Leoooo07/DueLens/issues/new?template=feedback.yml) if a step is confusing or the figures differ. You can help without writing code.

**Try a code change.** [Show what the result count represents](https://github.com/Leoooo07/DueLens/issues/1) is a small example with steps to reproduce and checks to run. Check its status and any linked pull requests first. If it is taken, [browse open starter issues](https://github.com/Leoooo07/DueLens/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) or propose a small improvement to the instructions.

1. Fork the repository and create a branch from `main` in your fork.
2. Open `DueLens.html` locally to reproduce the behaviour. For code changes, add a focused case to `test.cjs` and run `node --test test.cjs` with Node.js 24 or newer.
3. Open a pull request against `Leoooo07/DueLens` on `main`. Link the issue and show how to check the result with fictional data. Documentation corrections can include a manual check instead.

## Report a problem

Share the smallest fictional CSV that reproduces the problem, your ageing date and filters, the expected and actual results and the browser version.

Please keep bank statements, invoices, personal details, credentials and real identifiers out of public comments, commits and screenshots.

## Project checks

Keep calculation functions in the embedded `engine` script inside `DueLens.html`. Render imported fields as text and keep the tool usable offline.

For interface changes, try the README example and a fictional file. Check invalid input, filters, export and reset. Verify keyboard navigation and narrow screens.
