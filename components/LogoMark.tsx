import { Send } from "lucide-react";

export function LogoMark({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizes = {
    sm: "size-11 rounded-2xl",
    md: "size-16 rounded-[24px]",
    lg: "size-24 rounded-[32px]",
  };

  const iconSizes = {
    sm: 21,
    md: 30,
    lg: 42,
  };

  return (
    <span className={`relative grid shrink-0 place-items-center overflow-hidden bg-mint text-black shadow-sm ${sizes[size]}`}>
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.55),transparent_34%)]" />
      <Send className="relative -translate-x-0.5 translate-y-0.5 rotate-[-8deg]" size={iconSizes[size]} strokeWidth={3} />
    </span>
  );
}
