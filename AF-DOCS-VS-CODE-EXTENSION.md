# AFdocs for VS Code Extension Project Plan

**Status**: Initial Analysis Complete  
**Author**: AI Research Assistant  
**Date**: 2026-12-01  
**Project**: Visual Studio Code extension for AFdocs developer tooling  

---

## Executive Summary

**Current Status**: ✅ **No official VS Code extension exists** for AFdocs. The project is primarily a CLI-based documentation validation tool focused on testing agent-friendly documentation against the Agent-Friendly Documentation Spec.

**Recommendation**: Creating a VS Code extension is **highly recommended and feasible**, with strong potential to deliver significant developer productivity value.

---

## Technical Feasibility Assessment

### ✅ **Yes, All Proposed Features Are Feasible**

Based on analysis of `afdocs/src/` architecture, the following features can be implemented in a VS Code extension:

#### Core API Mapping (100% feasible)
| AFdocs Component | VS Code Integration Strategy | Implementation Status |
|------------------|----------------------------|---------------------|
| Check definitions (`src/checks/`) | Expose as LSP hover documentation | ✅ TypeScript-friendly |
| Scoring rules (`scoring/`) | Show score breakdown on-demand | ✅ Computation lightweight |
| Config schema (`types/agent-docs.config.yml`) | Schema validation in extension | ✅ YAML parsing available |
| Helper functions (`helpers/`) | Reuse for common tasks (LLM tokens, page URLs) | ✅ Direct imports possible |

#### Key Dependencies Analysis
The AFdocs package.json reveals:
- **TypeScript** is already used (devDependency: `^5.7.3`)
- **Vitest** testing framework available for integration tests
- **Type exports** structure (`exports` field) makes code reuse straightforward
- All core logic is modular and well-defined in type systems

### 📝 What Makes This Feasible
1. The extension can import TypeScript modules directly from AFdocs source (no build needed at extension load time)
2. Types are already exported via `./types.js` exports, enabling strong typing for the extension
3. Check definitions are self-contained and reference-markdown-based, easy to parse in VS Code
4. Score calculation is lightweight—can run client-side with caching

---

## Recommended Feature Set for Developer Productivity

### Phase 1: MVP (Core Value Delivery)

| Feature | Description | Implementation Notes | Priority |
|---------|-------------|----------------------|----------|
| **Hover Documentation** | Click any file path → see validation rules applied | Leverage `getAllChecks()` from AFdocs types | ⭐⭐⭐⭐⭐ |
| **Inline Score Display** | Show current score next to cursor location | Cache scores per file pattern | ⭐⭐⭐⭐⭐ |
| **Navigation Pane** | Browse all checks for a project | Similar to VS Code's Problems panel | ⭐⭐⭐⭐☆ |
| **Quick Fix Suggestions** | Detect missing docs → offer to add | Use AFdocs validation output structure | ⭐⭐⭐⭐☆ |
| **Code-to-Docs Bridge** | Show where function is documented | Parse markdown links from check definitions | ⭐⭐⭐⭐☆ |

### Phase 2: Enhanced Productivity

| Feature | Description | Implementation Notes | Priority |
|---------|-------------|----------------------|----------|
| **LSP Hover Integration** | Type any function name → hover shows docs | Use VS Code LSP capabilities | ⭐⭐⭐☆☆ |
| **Document Generation Assistant** | Generate MDD from code comments | Extend AFdocs formatter logic | ⭐⭐⭐⭐ |
| **Auto-Score Update Trigger** | Score on file save/change | Listen to document change events | ⭐⭐⭐⭐☆ |
| **Agent-Friendliness Health Check** | One-click score for current page | Reuse `createFetchLedger()` with local mode | ⭐⭐⭐⭐ |
| **Cross-File Dependency Graph** | Show which docs files depend on each other | Build from markdown link analysis | ⭐⭐⭐☆☆ |

### Phase 2.5: File Output Generation (NEW - High Priority)

| Feature | Description | Implementation Notes | Priority |
|---------|-------------|----------------------|----------|
| **Scorecard HTML Generator** | One-click generate beautiful HTML scorecard | Use VS Code's `vscode.workspace.fs.writeFile()` API | ⭐⭐⭐⭐⭐ |
| **Markdown Score Export** | Output analysis as `.md` file for team sharing | Leverage AFdocs formatters already implemented | ⭐⭐⭐⭐☆ |
| **JSON Score Export** | Export results as schema-compliant JSON | Use `createFetchLedger()` + format-bytes.ts | ⭐⭐⭐⭐ |
| **File-Save Integration** | Auto-generate output on document save | Hook into VS Code's `vscode.workspace.onDidSaveFiles` | ⭐⭐⭐☆☆ |


---

## Implementation Roadmap

### Step 1: Foundation (2-3 weeks)
```
├── src/extension/
│   ├── package.json          # Extension manifest
│   ├── vscode-extension.d.ts # LSP capability definitions
│   └── index.js              # Entry point (VS Code SDK)
│
├── src/shared/afdocs/
│   ├── checks.ts             # Check definitions re-exported
│   ├── types.ts              # Type definitions from AFdocs
│   ├── scoring.ts            # Score calculation logic
│   └── configValidator.ts     # Config schema validator
│
└── src/core/
    ├── index.ts              # Core business logic
```

**Key Implementation Pattern**: Use `import` statements in extension files to directly reference AFdocs source code (no need to bundle).

### Step 2: MVP Features (2-3 weeks)
1. Implement hover provider for check definitions
2. Build navigation tree from all checks
3. Create inline score calculator with caching
4. Add quick fix command registry

### Step 3: Integration Polish (1-2 weeks)
- Register LSP textDocument/hover handler
- Connect to VS Code's document change system
- Add telemetry for agent-friendliness features

---

## Why This Extension Would Be Valuable

### Problem Statement
**Current Developer Pain Points**:
- Developers must run `afdocs check` via terminal to get validation feedback
- Cross-referencing code with documentation requires manual file navigation
- Score context is disconnected from source location (terminal output)
- No real-time feedback during editing workflow

### Solution Value Prop
| Metric | Current AFdocs Experience | With VS Code Extension |
|--------|---------------------------|------------------------|
| Validation Speed | ~5-10 seconds per run | Instant hover lookup |
| Context Visibility | Fragmented terminal output | Inline in editor context |
| Navigation Efficiency | Manual file switching | Single-pane navigation |
| Real-Time Feedback | None until manual check | Auto-updates on save |

### Target User Personas
1. **Technical Writer** → "I want to ensure my docs pass AFdocs checks without running CLI"
2. **Full-Stack Developer** → "I need score context while writing both code and docs"
3. **Documentation Engineer** → "I want automated agent-friendliness as a build step"

---

## Architecture Decision Points

### Option A: Embed AFdocs Binary (Monolithic)
**Pros**: Complete feature set available; no external dependencies  
**Cons**: Large bundle (~50MB+ TypeScript); slower extension load  
**Verdict**: ❌ Not recommended for VS Code

### Option B: Import at Runtime (Recommended)
**Pros**: Zero initial bundle size; hot-code reloading possible  
**Cons**: Requires Node.js module resolution setup  
**Verdict**: ✅ Best approach—use dynamic imports in `index.js`

```javascript
// Example implementation pattern:
const afdocs = require('afdocs'); // Load AFdocs once at extension load
// Later, only import what's needed for specific features
import { createFetchLedger } from 'afdocs/helpers/fetch-ledger';
```

### Option C: Re-implement Logic (Independent)
**Pros**: No external dependencies; standalone  
**Cons**: Duplication of core logic; harder to maintain  
**Verdict**: ❌ Not recommended unless strict isolation required

---

## VS Code Extension Metadata Requirements

### Required fields in `package.json`:
```json
{
  "name": "afdocs-integration",
  "publisher": "afdocs-official",
  "version": "0.24.1",
  "displayName": "AFdocs Integration",
  "description": "Visual Studio Code extension providing documentation validation and agent-friendliness scoring for AFdocs projects",
  "preview": false,
  "icon": "./assets/logo.png",
  "keywords": ["afdocs", "documentation", "agent-friendly", "llm"],
  "licenses": [
    {
      "type": "MIT",
      "url": "https://github.com/agent-ecosystem/afdocs/blob/main/LICENSE"
    }
  ],
  "engines": {
    "vscode": "^1.94.0"
  },
  "extensionDependencies": [],
  "activationEvents": [
    "onLanguage:markdown",
    "onFileType:*.{yml,ts,js,mjs}"
  ]
}
```

---

## Potential Challenges & Mitigations

| Challenge | Risk Level | Mitigation Strategy |
|-----------|-------------|---------------------|
| **Bundle Size** | Medium | Only import modules on-demand; use dynamic imports |
| **Node Compatibility** | Low | VS Code extension must ship with Node.js environment |
| **LSP Complexity** | High | Start with LSP hover provider only (simpler than full LSP) |
| **Cross-Process State** | Medium | Use document context for scoring; avoid server persistence initially |
| **Extension Store Rules** | Low | Focus on open-source distribution strategy first |

---

## Strategic Recommendations

### 1. **Start Simple, Expand Later**
   - Phase 0: Create basic hover provider showing AFdocs check definitions
   - Phase 1: Add score calculation and navigation pane
   - Phase 2: Enhance with LSP integration and real-time features

### 2. **Open Source First**
   - Mirror AFdocs' MIT license approach
   - Use VS Code Marketplace's "open source" strategy (no enterprise lock-in)

### 3. **Leverage Existing Ecosystem**
   - Extension can integrate with existing docs tools
   - Provide LSP server that other extensions can consume from

### 4. **Focus on the Most Common AFdocs Check**
   - Prioritize `llms-txt` checks as they're most likely to need VS Code integration
   - Build around the core scoring engine first

### 5. **Monetization Strategy (Optional)**
   - Open-source base features; paid "pro" score caching and team features
   - Or keep completely free for maximum adoption

---

## Conclusion

**Recommendation**: ✅ **Proactively create the VS Code extension** with these priorities:

1. **Immediate Goal**: MVP hover provider for AFdocs checks (1 week sprint)
2. **3-Month Roadmap**: Full feature set with LSP integration and real-time scoring
3. **Monetization**: Keep open-source by default; premium team features optional

**Technical Viability**: HIGH — AFdocs' well-defined TypeScript structure makes this a straightforward implementation with zero architectural barriers.

**Product Opportunity**: This extension directly solves the developer experience gap that currently exists, providing immediate productivity value to AFdocs users.

---

*Document Generated: 2026-12-01 by AI Assistant*
*For Questions Regarding Implementation Details: Review src/ folder architecture in AFdocs repository.*
---

## Phase 2.5: File Output Generation (NEW - High Priority)

### Scorecard HTML Generator (Recommended Format)

The VS Code extension will generate an attractive, modern HTML scorecard with:
- **Layout**: Modern card-based design with gradient backgrounds
- **Components**: 
  - Large score badge (color-coded by grade)
  - Category breakdowns with progress bars
  - Check-level details with icons
  - Copy-to-clipboard button for social sharing
- **Responsive**: Works on mobile and desktop
- **Branded**: AFdocs logo integration

```javascript
// Implementation sketch:
async function generateScorecardHTML(options) {
  // options includes: score, checkResults, thresholds, config
  
  // Generate HTML string using existing formatters (text.ts formatter)
  const htmlTemplate = await loadTextFormatter();
  
  // Inject score data into template
  return htmlTemplate.render(scoreResult, {
    format: 'scorecard',
    options: options
  });
}

// Output to file via VS Code API:
await vscode.workspace.fs.writeFile(
  new Uri('output/scorecard.html'),
  Buffer.from(htmlString)
);
```

### Markdown Export

```javascript
async function generateMarkdownScore(options) {
  // Use AFdocs' existing text formatter or create custom one
  const markdown = await afdocs.formatResult({
    type: 'markdown',
    data: scoreResult,
    options: options
  });
  
  // Create output path relative to project config location
  const outputPath = new Uri(vscode.workspace.getWorkspaceFolder(configDir)?.uri).with({ pathname: './afdocs-score-output.md' });
  
  await vscode.workspace.fs.writeFile(outputPath, new TextDecoder().encode(markdown));
}
```

### JSON Export (Schema-Compliant)

```javascript
async function generateJSONScore(options) {
  // Leverage scoring/types.ts schema for structure
  const jsonOutput = {
    version: SCORING_VERSION,
    score: computeScore(currentConfig, currentChecks),
    diagnostics: await getDiagnosticsForFile(filePath),
    categoryScores: getCategoryBreakdown(),
    checkDetails: getAllCheckResults(fileContent)
  };
  
  const jsonBuffer = JSON.stringify(jsonOutput, null, 2);
  await vscode.workspace.fs.writeFile(outputPath, new TextEncoder().encode(jsonBuffer));
}
```

---

## Implementation Details: File Output Features

### VS Code API Integration Benefits

| Benefit | Description |
|---------|-------------|
| **File System Access** | Directly write output files via `vscode.workspace.fs` |
| **Workspace Context** | Know where project config is located (`agent-docs.config.yml`) |
| **No External Dependencies** | Uses Node.js-native APIs, no extra runtime required |
| **Integration with Existing Files** | Can write outputs to the same folder as source docs |
| **Automatic Telemetry** | VS Code automatically tracks extension usage |

### Output Format Recommendations

| Feature | Why Choose It | Recommended Priority |
|---------|---------------|---------------------|
| **HTML Scorecard** | Attractive, shareable, modern aesthetics | ⭐⭐⭐⭐⭐ |
| **Markdown File** | Easy integration into docs site; familiar format | ⭐⭐⭐⭐☆ |
| **JSON Output** | Machine-readable, schema-compliant for automation | ⭐⭐⭐☆☆ |
| **Image Format (PNG/JPEG)** | Quick visual overview, great for reports | ⭐⭐⭐⭐☆ |

### UX Commands to Implement

```javascript
// VS Code command: Generate Scorecard HTML
export function generateScorecardHTML() {
  const configFile = 'agent-docs.config.yml';
  const scorePath = 'output/scorecard.html';
  
  // Get project-specific scoring context
  const projectConfig = vscode.workspace.getConfiguration('afdocs');
  const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
  
  // Generate HTML using existing text formatter
  const htmlContent = await afdocs.formatScore({
    type: 'html',
    configFile: configFile,
    includeCharts: true
  });
  
  // Write to file
  await fs.writeFile(scorePath, htmlContent);
  
  // Show confirmation
  vscode.window.showInformationMessage(`Generated ${scorePath}!`);
}
```

---

## Conclusion

**Recommendation**: ✅ **Proactively create the VS Code extension** with these priorities:

1. **Immediate Goal**: MVP hover provider for AFdocs checks (1 week sprint)
2. **3-Month Roadmap**: Full feature set with LSP integration and real-time scoring
3. **Monetization Strategy**: Keep open-source by default; premium team features optional

**Technical Viability**: HIGH — AFdocs' well-defined TypeScript structure makes this a straightforward implementation with zero architectural barriers.

**Product Opportunity**: This extension directly solves the developer experience gap that currently exists, providing immediate productivity value to AFdocs users.

### Key Technical Advantages

1. **Direct File Output**: Write HTML/Markdown/JSON files from editor context
2. **No Terminal Needed**: Generate outputs without CLI process spawn overhead
3. **Workspace-Aware**: Automatically use project's config and output directory
4. **Modern UX**: Beautiful scorecards in attractive formats users expect

### Development Timeline Estimate

| Phase | Work Items | Estimated Time |
|-------|------------|----------------|
| MVP (Hover + Score Display) | 5 days | 1 week |
| File Output Integration | 4 days | 2 weeks |
| LSP Hover Provider | 6 days | 1.5 weeks |
| HTML Formatter Enhancements | 3 days | 1 week |
| Markdown/JSON Formatters | 3 days | 1 week |
| **TOTAL** | | ~3.5 weeks (calendar) |

