# Company Data — VS Code Extension

Instantly look up **revenue, employees, credit score, and financial data** for any company, right inside VS Code. Powered by [S.C.A.L.A. Score](https://score.get-scala.com) — 250M+ business records across 48 countries.

![Company Data hover preview](https://raw.githubusercontent.com/AlessandroBinda/company-data-vscode/main/demo.gif)

## Features

- **Hover lookup** — Select a company name in any file and hover over it to see a financial summary tooltip with revenue, employees, net income, credit score, and grade.
- **Command palette** — Run `Company Data: Lookup` from the command palette (`Ctrl+Shift+P` / `Cmd+Shift+P`), type a company name, and get instant results.
- **Quick pick** — When multiple companies match, choose from a list with financial details for each result.
- **Link to full profile** — One click to open the full company profile on Score by SCALA AI.
- **Zero configuration** — No API key needed. Works out of the box.
- **No dependencies** — Uses only the built-in Node.js `https` module. Lightweight and fast.

## Usage

### Hover

1. Select a company name (e.g., `Apple`, `Siemens`, `Fiat`) in any file.
2. Hover over the selection.
3. A tooltip appears with the company's financial data.

### Command Palette

1. Open the command palette (`Ctrl+Shift+P` / `Cmd+Shift+P`).
2. Type `Company Data: Lookup`.
3. Enter a company name.
4. View results in the quick pick list or information message.

## Data Coverage

| Metric | Coverage |
|--------|----------|
| Companies | 250M+ |
| Countries | 48 |
| Revenue | Where available |
| Employees | Where available |
| Credit Score | 0-100 scale |
| Credit Grade | AAA to D |

Data is sourced from public business registries and financial databases across Europe and beyond.

## Related Tools

This extension is part of the **SCALA AI company data toolkit**:

| Tool | Description |
|------|-------------|
| [enrich-companies (npm)](https://www.npmjs.com/package/enrich-companies) | CLI to enrich CSV files with company data. `npx enrich-companies input.csv` |
| [enrich-companies (PyPI)](https://pypi.org/project/enrich-companies/) | Python version. `pip install enrich-companies` |
| [company-lookup (npm)](https://www.npmjs.com/package/company-lookup) | Quick CLI lookup. `npx company-lookup "Apple"` |
| [enrich-companies-action](https://github.com/AlessandroBinda/enrich-companies-action) | GitHub Action for CI/CD pipelines |
| [scala-mcp-server](https://www.npmjs.com/package/scala-mcp-server) | MCP server for Claude, Cursor, and AI agents |
| [SCALA Score Chrome Extension](https://score.get-scala.com) | See company data on any webpage |
| [S.C.A.L.A. Score](https://score.get-scala.com) | Full web search across 250M+ companies |

## Requirements

- VS Code 1.80.0 or later.
- Internet connection (queries the Score API).

## Building from Source

```bash
git clone https://github.com/AlessandroBinda/company-data-vscode.git
cd company-data-vscode
npm install
npm run compile
```

To package as a `.vsix`:

```bash
npx @vscode/vsce package
```

## Author

**Alessandro Binda** — [SCALA AI](https://get-scala.com)

- [Score — Company Intelligence](https://score.get-scala.com)
- [GitHub](https://github.com/AlessandroBinda)
- [npm](https://www.npmjs.com/~scalaaios)

## License

MIT
