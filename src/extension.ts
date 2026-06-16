import * as vscode from 'vscode';
import * as https from 'https';

// ─── Types ───

interface CompanyResult {
  id: number;
  name: string;
  country: string;
  city: string;
  revenue: number | null;
  employees: number | null;
  net_income: number | null;
  score: number | null;
  grade: string | null;
}

interface SearchResponse {
  total: number;
  results: CompanyResult[];
}

// ─── API ───

const API_BASE = 'https://score.get-scala.com';

function searchCompany(query: string, limit: number = 1): Promise<SearchResponse> {
  return new Promise((resolve, reject) => {
    const url = `${API_BASE}/api/search?q=${encodeURIComponent(query)}&limit=${limit}`;

    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk: Buffer) => { data += chunk.toString(); });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data) as SearchResponse;
          resolve(parsed);
        } catch {
          reject(new Error('Invalid response from Score API'));
        }
      });
    }).on('error', (err: Error) => {
      reject(new Error(`Score API request failed: ${err.message}`));
    });
  });
}

// ─── Formatting ───

function formatRevenue(value: number | null): string {
  if (value == null) { return '--'; }
  if (value >= 1e9) { return '€' + (value / 1e9).toFixed(1) + 'B'; }
  if (value >= 1e6) { return '€' + (value / 1e6).toFixed(0) + 'M'; }
  if (value >= 1e3) { return '€' + (value / 1e3).toFixed(0) + 'K'; }
  return '€' + String(value);
}

function formatEmployees(value: number | null): string {
  if (value == null) { return '--'; }
  if (value >= 1e6) { return (value / 1e6).toFixed(1) + 'M'; }
  if (value >= 1e3) { return (value / 1e3).toFixed(1) + 'K'; }
  return String(value);
}

function gradeEmoji(grade: string | null): string {
  if (!grade) { return ''; }
  const g = grade.toUpperCase().replace(/[^A-Z]/g, '');
  if (g === 'AAA' || g === 'AA') { return '✅'; }
  if (g === 'A') { return '🟢'; }
  if (g === 'BBB') { return '🟡'; }
  if (g === 'BB') { return '🟠'; }
  return '🔴';
}

function buildMarkdown(c: CompanyResult): vscode.MarkdownString {
  const md = new vscode.MarkdownString();
  md.isTrusted = true;
  md.supportHtml = true;

  const location = [c.city, c.country].filter(Boolean).join(', ');
  const gradeDisplay = c.grade ? `${gradeEmoji(c.grade)} ${c.grade}` : '--';

  md.appendMarkdown(`### ${c.name}\n\n`);
  if (location) {
    md.appendMarkdown(`*${location}*\n\n`);
  }
  md.appendMarkdown(`| Metric | Value |\n`);
  md.appendMarkdown(`|--------|-------|\n`);
  md.appendMarkdown(`| **Revenue** | ${formatRevenue(c.revenue)} |\n`);
  md.appendMarkdown(`| **Employees** | ${formatEmployees(c.employees)} |\n`);
  md.appendMarkdown(`| **Net Income** | ${formatRevenue(c.net_income)} |\n`);
  md.appendMarkdown(`| **Credit Score** | ${c.score != null ? c.score + '/100' : '--'} |\n`);
  md.appendMarkdown(`| **Grade** | ${gradeDisplay} |\n`);
  md.appendMarkdown(`\n---\n`);
  md.appendMarkdown(`[View full profile](${API_BASE}/company/${c.id}) | `);
  md.appendMarkdown(`[Score by SCALA AI](${API_BASE})\n`);

  return md;
}

function buildInfoMessage(c: CompanyResult): string {
  const location = [c.city, c.country].filter(Boolean).join(', ');
  const parts = [c.name];
  if (location) { parts.push(location); }
  parts.push(`Revenue: ${formatRevenue(c.revenue)}`);
  parts.push(`Employees: ${formatEmployees(c.employees)}`);
  parts.push(`Score: ${c.score != null ? c.score + '/100' : '--'}`);
  if (c.grade) { parts.push(`Grade: ${c.grade}`); }
  return parts.join(' | ');
}

// ─── Extension ───

export function activate(context: vscode.ExtensionContext): void {

  // Hover provider — shows data when hovering over selected text
  const hoverProvider = vscode.languages.registerHoverProvider(
    { scheme: '*', language: '*' },
    {
      async provideHover(
        document: vscode.TextDocument,
        position: vscode.Position
      ): Promise<vscode.Hover | undefined> {
        const editor = vscode.window.activeTextEditor;
        if (!editor) { return undefined; }

        const selection = editor.selection;
        if (selection.isEmpty) { return undefined; }
        if (!selection.contains(position)) { return undefined; }

        const selectedText = document.getText(selection).trim();
        if (selectedText.length < 2 || selectedText.length > 200) { return undefined; }

        // Skip if selection looks like code (contains common operators/syntax)
        if (/[{}();=<>!&|+\-*/\\]/.test(selectedText)) { return undefined; }

        try {
          const response = await searchCompany(selectedText, 1);
          if (!response.results || response.results.length === 0) {
            return undefined;
          }

          const company = response.results[0];
          const md = buildMarkdown(company);
          return new vscode.Hover(md, selection);
        } catch {
          return undefined;
        }
      }
    }
  );

  // Command: Company Data: Lookup
  const lookupCommand = vscode.commands.registerCommand(
    'company-data.lookup',
    async () => {
      const query = await vscode.window.showInputBox({
        prompt: 'Enter a company name to look up',
        placeHolder: 'e.g. Apple, Siemens, Fiat...',
        validateInput: (value: string) => {
          if (value.trim().length < 2) {
            return 'Enter at least 2 characters';
          }
          return null;
        }
      });

      if (!query) { return; }

      try {
        const response = await searchCompany(query.trim(), 5);

        if (!response.results || response.results.length === 0) {
          vscode.window.showInformationMessage(
            `No company data found for "${query}".`
          );
          return;
        }

        if (response.results.length === 1) {
          const msg = buildInfoMessage(response.results[0]);
          const action = await vscode.window.showInformationMessage(
            msg,
            'View on Score'
          );
          if (action === 'View on Score') {
            vscode.env.openExternal(
              vscode.Uri.parse(`${API_BASE}/company/${response.results[0].id}`)
            );
          }
          return;
        }

        // Multiple results — let user pick
        const items = response.results.map((c) => ({
          label: c.name,
          description: [c.city, c.country].filter(Boolean).join(', '),
          detail: `Revenue: ${formatRevenue(c.revenue)} | Employees: ${formatEmployees(c.employees)} | Score: ${c.score != null ? c.score + '/100' : '--'}`,
          company: c
        }));

        const picked = await vscode.window.showQuickPick(items, {
          placeHolder: 'Select a company',
          matchOnDescription: true,
          matchOnDetail: true
        });

        if (picked) {
          const action = await vscode.window.showInformationMessage(
            buildInfoMessage(picked.company),
            'View on Score'
          );
          if (action === 'View on Score') {
            vscode.env.openExternal(
              vscode.Uri.parse(`${API_BASE}/company/${picked.company.id}`)
            );
          }
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        vscode.window.showErrorMessage(
          `Company lookup failed: ${message}`
        );
      }
    }
  );

  context.subscriptions.push(hoverProvider, lookupCommand);
}

export function deactivate(): void {
  // Nothing to clean up
}
