import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { resolve } from "path";

// https://vite.dev/config/
export default defineConfig({
    base: "/",
    plugins: [
        svelte({ hot: !process.env.VITEST }),
        {
            // Dev-only: serve locale-prefixed routes from their source entry.
            // Strips /en/ or /ru/ prefix so Vite finds the actual file/page.
            // Covers:  /ru/products/x/          → /products/x/
            //          /en/products/x/main.ts   → /products/x/main.ts
            //          /ru/blog/x/              → /blog/x/
            //          /en/blog/                → /blog/           (listing page)
            //          /en/blog/main.ts         → /blog/main.ts
            //          /en/privacy-policy/      → /privacy-policy/
            //          /en/glossary/            → /glossary/
            // Note the trailing `.*` (not `.+`): the bare listing route
            // `/en/blog/` has nothing after the slash, so `.+` would miss it
            // and Vite's SPA fallback would serve the root index.html instead.
            name: "locale-fallback",
            configureServer(server) {
                server.middlewares.use((req, _res, next) => {
                    const url = req.url ?? "";
                    const m = url.match(/^\/(en|ru)(\/(?:products|blog|privacy-policy|press|resources|partners|ai-dreaming|glossary|for)\/.*)/);
                    if (m) {
                        req.url = m[2];
                    }
                    next();
                });
            },
        },
    ],
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, "index.html"),
                notFound: resolve(__dirname, "404.html"),
                accountingAi: resolve(__dirname, "products/accounting-ai/index.html"),
                emarketingAi: resolve(__dirname, "products/emarketing-ai/index.html"),
                budgetAssistant: resolve(__dirname, "products/budget-assistant/index.html"),
                ngxChat: resolve(__dirname, "products/ngx-chat/index.html"),
                testingAi: resolve(__dirname, "products/testing-ai/index.html"),
                legalkaKb: resolve(__dirname, "products/legalka-kb/index.html"),
                industryAccounting: resolve(__dirname, "for/accounting/index.html"),
                industryLegal: resolve(__dirname, "for/legal/index.html"),
                industrySmbOps: resolve(__dirname, "for/smb-ops/index.html"),
                privacyPolicy: resolve(__dirname, "privacy-policy/index.html"),
                press: resolve(__dirname, "press/index.html"),
                resources: resolve(__dirname, "resources/index.html"),
                partners: resolve(__dirname, "partners/index.html"),
                aiDreaming: resolve(__dirname, "ai-dreaming/index.html"),
                glossary: resolve(__dirname, "glossary/index.html"),
                blog: resolve(__dirname, "blog/index.html"),
                scmArticle: resolve(__dirname, "blog/scm-ai-agents-supply-chain/index.html"),
                ngxChatArticle: resolve(__dirname, "blog/ngx-open-web-ui-chat-tutorial/index.html"),
                accountingAiArticle: resolve(__dirname, "blog/accounting-ai-polish-tax-automation/index.html"),
                emarketingAiArticle: resolve(__dirname, "blog/emarketing-ai-content-automation/index.html"),
                budgetAssistantArticle: resolve(__dirname, "blog/ai-budget-assistant-receipt-ocr-gpt4/index.html"),
                testingAiArticle: resolve(__dirname, "blog/testing-ai-agent-orchestration/index.html"),
                legalkaKbArticle: resolve(__dirname, "blog/legalka-kb-ai-architecture/index.html"),
                accountingAiArchitectureArticle: resolve(__dirname, "blog/accounting-ai-agent-architecture/index.html"),
                budgetAiArchitectureArticle: resolve(__dirname, "blog/ai-budget-assistant-ai-architecture/index.html"),
                emarketingAiArchitectureArticle: resolve(__dirname, "blog/emarketing-ai-agent-architecture/index.html"),
                selfImprovingAgentTeamsArticle: resolve(__dirname, "blog/self-improving-agent-teams/index.html"),
                geoAeoArticle: resolve(__dirname, "blog/geo-aeo-generative-answer-engine-optimization/index.html"),
                agentCostArticle: resolve(__dirname, "blog/ai-agent-cost-per-month-model/index.html"),
                aiActArticle: resolve(__dirname, "blog/ai-act-sierpien-2026-co-obowiazuje/index.html"),
                wfirmaAssistantArticle: resolve(__dirname, "blog/asystent-ai-wfirma-vat-pit/index.html"),
                ksefReadinessArticle: resolve(__dirname, "blog/ksef-2026-co-zrobic-jesli-nie-jestes-gotowy/index.html"),
                aiFundingArticle: resolve(__dirname, "blog/dotacje-na-ai-dla-firm-2026/index.html"),
                aiCitationMonitorGeminiFreeQuotaArticle: resolve(__dirname, "blog/ai-citation-monitor-gemini-free-quota/index.html"),
                llmMetricSemanticsAnalyticsArticle: resolve(__dirname, "blog/llm-metric-semantics-analytics/index.html"),
                oFirmieMicodeArticle: resolve(__dirname, "blog/o-firmie-micode/index.html"),
                jevSystemOneGdzieWNaszychAgentachArticle: resolve(__dirname, "blog/jev-system-one-gdzie-w-naszych-agentach/index.html"),
                llmWikiKarpathyJakToRobimyArticle: resolve(__dirname, "blog/llm-wiki-karpathy-jak-to-robimy/index.html"),
                aiBudgetPromoVideosRenderedInCodeArticle: resolve(__dirname, "blog/ai-budget-promo-videos-rendered-in-code/index.html"),
                aiBudgetPencilFilmsOwnFacesArticle: resolve(__dirname, "blog/ai-budget-pencil-films-own-faces/index.html"),
                claudeCodeModsForEveryProjectArticle: resolve(__dirname, "blog/claude-code-mods-for-every-project/index.html"),
                langgraphAgent80ToolsStructureArticle: resolve(__dirname, "blog/langgraph-agent-80-tools-structure/index.html"),
                aiTestCasesFromSourceCodeArticle: resolve(__dirname, "blog/ai-test-cases-from-source-code/index.html"),
                aiBudgetPublicApiOauthAiAccountingArticle: resolve(__dirname, "blog/ai-budget-public-api-oauth-ai-accounting/index.html"),
                aiBudgetMcpConnectorClaudeChatgptArticle: resolve(__dirname, "blog/ai-budget-mcp-connector-claude-chatgpt/index.html"),
                aiBudgetSupportChatElevenLanguagesArticle: resolve(__dirname, "blog/ai-budget-support-chat-eleven-languages/index.html"),
                aiBudgetChatChartsModelNeverSeesAmountsArticle: resolve(__dirname, "blog/ai-budget-chat-charts-model-never-sees-amounts/index.html"),
                eksiegowyAiGooglePlayTwaAlternativeBillingArticle: resolve(__dirname, "blog/eksiegowy-ai-google-play-twa-alternative-billing/index.html"),
                unhobblingClaudeCodeHarnessTwoProjectsArticle: resolve(__dirname, "blog/unhobbling-claude-code-harness-two-projects/index.html"),
                openaiModelRetirementGpt6MigrationArticle: resolve(__dirname, "blog/openai-model-retirement-gpt-6-migration/index.html"),
            },
        },
    },
    test: {
        globals: true,
        environment: "jsdom",
        setupFiles: ["./src/setupTests.js"],
        // Mounting a Svelte component with its translations loaded takes 2-8s in
        // jsdom, which sits right on vitest's 5s default. Run alone the component
        // suites pass; run together under load a random handful times out, which
        // looked like a flaky test but was a budget set too tight.
        testTimeout: 20000,
    },
    resolve: process.env.VITEST
        ? {
              conditions: ["browser"],
          }
        : undefined,
});
