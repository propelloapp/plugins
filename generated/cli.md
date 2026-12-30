# Propello CLI

Run the CLI in the app’s Propello sandbox. The default check writes `report.json` and `report.html`.

```text
Usage: propello <command> [options]

Commands:
  check     Run quality, SEO, accessibility, performance, security, and data checks

Options for `propello check`:
  --out <dir>              Directory for report.json and report.html (default: .propello/report)
  --experts <a,b,...>      Comma-separated subset of experts to run
  --fail-on <level>        Exit 1 on findings at or above severity: error | warning
  --fast                   For use while working: skip the browser checks (axe-core,
                           contrast, phone layout, screenshots, Lighthouse).
                           A release runs the full check, without --fast
  --no-browser             Same as --fast
  --no-build               Reuse existing build output without running the build command
  --json                   Print the full JSON report to stdout
  --cwd <dir>              App directory to check (default: current directory)
```
