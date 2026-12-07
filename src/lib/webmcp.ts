/**
 * WebMCP: exposes a few read-only tools to in-browser AI agents through
 * navigator.modelContext (https://webmachinelearning.github.io/webmcp/).
 * Feature-detected, so it is a no-op in browsers without the API and during SSR.
 * Every tool only returns public information that is already on the website.
 */

type ToolResult = { content: { type: 'text'; text: string }[] };

interface WebMcpTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: { readOnlyHint?: boolean };
  execute: (args: Record<string, unknown>) => Promise<ToolResult>;
}

interface ModelContext {
  registerTool: (tool: WebMcpTool) => unknown;
}

const SITE = 'https://www.controvallc.com';

const text = (value: unknown): ToolResult => ({
  content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) }],
});

const tools: WebMcpTool[] = [
  {
    name: 'list_services',
    description:
      'List the VoIP, WebRTC and Voice AI engineering services Controva LLC offers, with a short description and the page URL for each.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true },
    async execute() {
      const { nicheServices } = await import('@/data/content');
      return text(
        nicheServices.map((s) => ({
          name: s.title,
          description: s.description,
          url: `${SITE}/services/${s.slug}`,
        })),
      );
    },
  },
  {
    name: 'search_articles',
    description:
      'Search Controva engineering blog articles (VoIP, SIP, FreeSWITCH, Kamailio, WebRTC, Voice AI) by keyword. Returns title, summary and URL for the best matches.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Keywords to look for, e.g. "SIP trunk failover"' },
        limit: { type: 'number', description: 'Maximum results (default 5, max 10)' },
      },
      required: ['query'],
    },
    annotations: { readOnlyHint: true },
    async execute(args) {
      const { blogPosts } = await import('@/data/blog');
      const terms = String(args.query ?? '')
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);
      const limit = Math.min(Math.max(Number(args.limit) || 5, 1), 10);
      const scored = blogPosts
        .map((p) => {
          const hay = `${p.title} ${p.excerpt} ${p.category}`.toLowerCase();
          return { p, score: terms.reduce((n, t) => n + (hay.includes(t) ? 1 : 0), 0) };
        })
        .filter((r) => r.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
      return text(
        scored.map(({ p }) => ({ title: p.title, summary: p.excerpt, url: `${SITE}/blog/${p.slug}` })),
      );
    },
  },
  {
    name: 'get_contact_info',
    description: 'Get the public contact details for Controva LLC and the URL of the contact page.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true },
    async execute() {
      return text({
        company: 'Controva LLC',
        email: 'support@controvallc.com',
        phone: '+447763090208',
        contactPage: `${SITE}/contact`,
      });
    },
  },
];

export function registerWebMcpTools(): void {
  if (typeof navigator === 'undefined') return;
  const mc = (navigator as unknown as { modelContext?: ModelContext }).modelContext;
  if (!mc || typeof mc.registerTool !== 'function') return;
  for (const tool of tools) {
    try {
      mc.registerTool(tool);
    } catch {
      // Already registered (e.g. React StrictMode double effect) or unsupported shape.
    }
  }
}
