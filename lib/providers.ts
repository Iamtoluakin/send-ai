import { CREDIT_SYMBOL, formatCredits } from "@/lib/credits";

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
  enabled: boolean;
  creditLabel: string;
  estimateUnit: string;
  exchange: {
    baseSaiCredits: number;
    equivalentQuantity: number;
    equivalentName: string;
    kind: "credits" | "monthly_plan";
  };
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
    description: "Standard exchange estimate for OpenAI-supported usage",
    availability: "Available",
    enabled: true,
    creditLabel: "OpenAI credits",
    estimateUnit: "OpenAI credits",
    exchange: {
      baseSaiCredits: 500,
      equivalentQuantity: 500,
      equivalentName: "OpenAI credits",
      kind: "credits",
    },
  },
  {
    key: "anthropic",
    name: "Anthropic Claude",
    logo: "CL",
    accent: "bg-[#D4A373] text-black",
    products: [{ key: "claude", name: "Claude", category: "Assistant" }],
    productSummary: "Claude",
    description: "Standard exchange estimate for Claude usage",
    availability: "Available",
    enabled: true,
    creditLabel: "Claude Pro",
    estimateUnit: "Claude Pro",
    exchange: {
      baseSaiCredits: 500,
      equivalentQuantity: 1,
      equivalentName: "month Claude Pro",
      kind: "monthly_plan",
    },
  },
  {
    key: "google",
    name: "Gemini",
    logo: "G",
    accent: "bg-pool text-black",
    products: [{ key: "gemini", name: "Gemini", category: "Google AI" }],
    productSummary: "Gemini",
    description: "Standard exchange estimate for Gemini usage",
    availability: "Available",
    enabled: true,
    creditLabel: "Google AI Pro",
    estimateUnit: "Google AI Pro",
    exchange: {
      baseSaiCredits: 500,
      equivalentQuantity: 1,
      equivalentName: "month Google AI Pro",
      kind: "monthly_plan",
    },
  },
  {
    key: "github",
    name: "GitHub Copilot",
    logo: "GH",
    accent: "bg-[#24292F] text-white",
    products: [{ key: "copilot", name: "Copilot", category: "Developer AI" }],
    productSummary: "Copilot",
    description: "Standard exchange estimate for Copilot usage",
    availability: "Coming Soon",
    enabled: false,
    creditLabel: "Copilot credits",
    estimateUnit: "Copilot credits",
    exchange: {
      baseSaiCredits: 500,
      equivalentQuantity: 500,
      equivalentName: "Copilot credits",
      kind: "credits",
    },
  },
  {
    key: "cursor",
    name: "Cursor",
    logo: "CU",
    accent: "bg-plum text-white",
    products: [{ key: "cursor-ai", name: "Cursor AI", category: "AI Coding" }],
    productSummary: "Cursor AI",
    description: "Standard exchange estimate for Cursor usage",
    availability: "Coming Soon",
    enabled: false,
    creditLabel: "Cursor credits",
    estimateUnit: "Cursor credits",
    exchange: {
      baseSaiCredits: 500,
      equivalentQuantity: 500,
      equivalentName: "Cursor credits",
      kind: "credits",
    },
  },
  {
    key: "perplexity",
    name: "Perplexity",
    logo: "PX",
    accent: "bg-mint text-black",
    products: [{ key: "perplexity-ai", name: "Perplexity AI", category: "Research AI" }],
    productSummary: "Perplexity AI",
    description: "Standard exchange estimate for Perplexity usage",
    availability: "Coming Soon",
    enabled: false,
    creditLabel: "Perplexity credits",
    estimateUnit: "Perplexity credits",
    exchange: {
      baseSaiCredits: 500,
      equivalentQuantity: 500,
      equivalentName: "Perplexity credits",
      kind: "credits",
    },
  },
  {
    key: "replit",
    name: "Replit",
    logo: "R",
    accent: "bg-ember text-black",
    products: [{ key: "replit-ai", name: "Replit AI", category: "Build AI" }],
    productSummary: "Replit AI",
    description: "Standard exchange estimate for Replit usage",
    availability: "Coming Soon",
    enabled: false,
    creditLabel: "Replit credits",
    estimateUnit: "Replit credits",
    exchange: {
      baseSaiCredits: 500,
      equivalentQuantity: 500,
      equivalentName: "Replit credits",
      kind: "credits",
    },
  },
];

export const supportedProviders = aiProviders.filter((provider) => provider.enabled);

export function isProviderSupported(providerKey: string) {
  return aiProviders.some((provider) => provider.key === providerKey && provider.enabled);
}

export function estimateProviderCredits(saiCredits: number, provider: AiProvider) {
  const multiplier = saiCredits / provider.exchange.baseSaiCredits;
  return Math.round(provider.exchange.equivalentQuantity * multiplier);
}

export function formatProviderEquivalent(saiCredits: number, provider: AiProvider) {
  const multiplier = saiCredits / provider.exchange.baseSaiCredits;

  if (provider.exchange.kind === "credits") {
    return `${formatCredits(estimateProviderCredits(saiCredits, provider))} ${provider.exchange.equivalentName}`;
  }

  if (Number.isInteger(multiplier) && multiplier > 0) {
    const unit = multiplier === 1
      ? provider.exchange.equivalentName
      : provider.exchange.equivalentName.replace("month ", "months ");
    return `${formatCredits(multiplier)} ${unit}`;
  }

  return `${Math.round(multiplier * 100)}% of 1 ${provider.exchange.equivalentName}`;
}

export function formatProviderExchangeRate(provider: AiProvider) {
  return `${formatCredits(provider.exchange.baseSaiCredits)} ${CREDIT_SYMBOL} = ${formatProviderEquivalent(
    provider.exchange.baseSaiCredits,
    provider,
  )}`;
}
