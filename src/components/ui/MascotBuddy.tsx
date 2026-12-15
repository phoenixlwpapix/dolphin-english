import Image from "next/image";

export interface MascotBuddyProps {
  variant?: "mascot" | "dolphin";
  size?: "sm" | "md" | "lg";
  title?: string;
  message?: string;
  className?: string;
}

const SIZE_CONFIG = {
  sm: {
    box: "w-14 h-14",
    sizes: "56px",
  },
  md: {
    box: "w-24 h-24",
    sizes: "96px",
  },
  lg: {
    box: "w-32 h-32 sm:w-36 sm:h-36",
    sizes: "144px",
  },
} as const;

export function MascotBuddy({
  variant = "mascot",
  size = "md",
  title,
  message,
  className = "",
}: MascotBuddyProps) {
  const src =
    variant === "dolphin" ? "/dolphin-logo-2.png" : "/dolphin-1-mascot.png";
  const alt =
    variant === "dolphin" ? "Dolphin buddy" : "Dolphin English mascot";
  const sizeStyles = SIZE_CONFIG[size];
  const hasBubble = Boolean(title || message);

  return (
    <div
      className={`inline-flex items-center gap-3.5 ${className}`}
    >
      <div className={`relative shrink-0 ${sizeStyles.box}`}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizeStyles.sizes}
          className="object-contain drop-shadow-sm"
        />
      </div>

      {hasBubble && (
        <div className="relative bg-card border-2 border-border border-b-4 rounded-2xl px-4 py-3 text-left max-w-md shadow-sm">
          {title && (
            <p className="text-sm font-bold text-foreground leading-snug">
              {title}
            </p>
          )}
          {message && (
            <p
              className={`text-sm text-muted-foreground leading-relaxed ${
                title ? "mt-1" : ""
              }`}
            >
              {message}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
