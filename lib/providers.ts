export type ProviderKey =
  | "openai"
  | "github"
  | "anthropic"
  | "google"
  | "cursor"
  | "perplexity"
  | "replit";

export type ProviderAvailability = "Available" | "Coming Soon" | "Integration Required";

export type AiProduct = {
  key: string;
  name: string;
  category: string;
};

export type AiProvider = {
  key: ProviderKey;
  name: string;
  logo: string;
  accent: string;
  products: AiProduct[];
  productSummary: string;
  description: string;
  availability: ProviderAvailability;
  estimateRate: number;
  estimateUnit: string;
};

export const aiProviders: AiProvider[] = [
  {
    key: "openai",
    name: "OpenAI / Codex",
    logo: "OA",
    accent: "bg-black text-white dark:bg-white dark:text-black",
    products: [
      { key: "chatgpt", name: "ChatGPT", category: "Assistant" },
      { key: "codex", name: "Codex", category: "Coding" },
      { key: "api", name: "API", category: "Developer platform" },
    ],
    productSummary: "ChatGPT / Codex / API",
    description: "Estimated value for OpenAI-supported AI usage",
    availability: "Integration Required",
    estimateRate: 1,
    estimateUnit: "OpenAI-estimated AI",
  },
  {
    key: "github",
    name: "GitHub Copilot",
    logo: "GH",
    accent: "bg-[#24292F] text-white",
    products: [{ key: "copilot", name: "Copilot", category: "Developer AI" }],
    productSummary: "Copilot",
    description: "Estimated value for Copilot usage",
    availability: "Integration Required",
    estimateRate: 0.8,
    estimateUnit: "Copilot-estimated AI",
  },
  {
    key: "anthropic",
    name: "Claude",
    logo: "CL",
    accent: "bg-[#D4A373] text-black",
    products: [{ key: "claude", name: "Claude", category: "Assistant" }],
    productSummary: "Claude",
    description: "Estimated value for Claude usage",
    availability: "Coming Soon",
    estimateRate: 0.7,
    estimateUnit: "Claude-estimated AI",
  },
  {
    key: "google",
    name: "Gemini",
    logo: "G",
    accent: "bg-pool text-black",
    products: [{ key: "gemini", name: "Gemini", category: "Google AI" }],
    productSummary: "Gemini",
    description: "Estimated value for Gemini usage",
    availability: "Coming Soon",
    estimateRate: 0.9,
    estimateUnit: "Gemini-estimated AI",
  },
  {
    key: "cursor",
    name: "Cursor",
    logo: "CU",
    accent: "bg-plum text-white",
    products: [{ key: "cursor-ai", name: "Cursor AI", category: "AI Coding" }],
    productSummary: "Cursor AI",
    description: "Estimated value for Cursor usage",
    availability: "Coming Soon",
    estimateRate: 0.76,
    estimateUnit: "Cursor-estimated AI",
  },
  {
    key: "perplexity",
    name: "Perplexity",
    logo: "PX",
    accent: "bg-mint text-black",
    products: [{ key: "perplexity-ai", name: "Perplexity AI", category: "Research AI" }],
    productSummary: "Perplexity AI",
    description: "Estimated value for Perplexity usage",
    availability: "Coming Soon",
    estimateRate: 0.85,
    estimateUnit: "Perplexity-estimated AI",
  },
  {
    key: "replit",
    name: "Replit",
    logo: "R",
    accent: "bg-ember text-black",
    products: [{ key: "replit-ai", name: "Replit AI", category: "Build AI" }],
    productSummary: "Replit AI",
    description: "Estimated value for Replit usage",
    availability: "Coming Soon",
    estimateRate: 0.72,
    estimateUnit: "Replit-estimated AI",
  },
];

export function estimateProviderCredits(balanceCredits: number, provider: AiProvider) {
  return Math.round(balanceCredits * provider.estimateRate);
}
