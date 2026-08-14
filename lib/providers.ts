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
  balanceCredits: number;
};

export const aiProviders: AiProvider[] = [
  {
    key: "openai",
    name: "OpenAI",
    logo: "OA",
    accent: "bg-black text-white dark:bg-white dark:text-black",
    products: [
      { key: "chatgpt", name: "ChatGPT", category: "Assistant" },
      { key: "codex", name: "Codex", category: "Coding" },
      { key: "api", name: "API", category: "Developer platform" },
    ],
    productSummary: "ChatGPT / Codex / API",
    description: "Buy OpenAI-supported AI credits",
    availability: "Integration Required",
    balanceCredits: 5000,
  },
  {
    key: "github",
    name: "GitHub",
    logo: "GH",
    accent: "bg-[#24292F] text-white",
    products: [{ key: "copilot", name: "Copilot", category: "Developer AI" }],
    productSummary: "Copilot",
    description: "Buy GitHub Copilot AI credits",
    availability: "Integration Required",
    balanceCredits: 4000,
  },
  {
    key: "anthropic",
    name: "Anthropic",
    logo: "AN",
    accent: "bg-[#D4A373] text-black",
    products: [{ key: "claude", name: "Claude", category: "Assistant" }],
    productSummary: "Claude",
    description: "Buy Claude AI credits",
    availability: "Coming Soon",
    balanceCredits: 3500,
  },
  {
    key: "google",
    name: "Google",
    logo: "G",
    accent: "bg-pool text-black",
    products: [{ key: "gemini", name: "Gemini", category: "Google AI" }],
    productSummary: "Gemini",
    description: "Buy Gemini AI credits",
    availability: "Coming Soon",
    balanceCredits: 2500,
  },
  {
    key: "cursor",
    name: "Cursor",
    logo: "CU",
    accent: "bg-plum text-white",
    products: [{ key: "cursor-ai", name: "Cursor AI", category: "AI Coding" }],
    productSummary: "Cursor AI",
    description: "Buy Cursor credits",
    availability: "Coming Soon",
    balanceCredits: 2500,
  },
  {
    key: "perplexity",
    name: "Perplexity",
    logo: "PX",
    accent: "bg-mint text-black",
    products: [{ key: "perplexity-ai", name: "Perplexity AI", category: "Research AI" }],
    productSummary: "Perplexity AI",
    description: "Buy Perplexity credits",
    availability: "Coming Soon",
    balanceCredits: 0,
  },
  {
    key: "replit",
    name: "Replit",
    logo: "R",
    accent: "bg-ember text-black",
    products: [{ key: "replit-ai", name: "Replit AI", category: "Build AI" }],
    productSummary: "Replit AI",
    description: "Buy Replit credits",
    availability: "Coming Soon",
    balanceCredits: 0,
  },
];

export function getPrimaryProduct(provider: AiProvider) {
  return provider.products[0];
}
