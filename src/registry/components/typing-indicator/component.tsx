import type { CSSProperties, HTMLAttributes } from "react";

export type TypingIndicatorConfig = {
  name: string;
  showName: boolean;
  variant: "bubble" | "plain";
  speed: number;
  bubbleColor: string;
  dotColor: string;
  textColor: string;
  size: number;
};

export const typingIndicatorDefaults: TypingIndicatorConfig = {
  // @pui-defaults-start
  name: "Ada",
  showName: true,
  variant: "bubble",
  speed: 1000,
  bubbleColor: "#F5F5F4",
  dotColor: "#78716C",
  textColor: "#57534E",
  size: 8,
  // @pui-defaults-end
};

type TypingIndicatorProps = Partial<TypingIndicatorConfig> & HTMLAttributes<HTMLDivElement>;

/**
 * "Ada is typing…": three dots bouncing in a ripple inside a chat bubble.
 * It's a polite status, so screen readers hear who's typing; the dots are
 * decorative. With reduced motion the dots fade gently instead of bouncing.
 * Pure CSS (Tailwind's animate-bounce and animate-pulse).
 */
export function TypingIndicator({
  name = typingIndicatorDefaults.name,
  showName = typingIndicatorDefaults.showName,
  variant = typingIndicatorDefaults.variant,
  speed = typingIndicatorDefaults.speed,
  bubbleColor = typingIndicatorDefaults.bubbleColor,
  dotColor = typingIndicatorDefaults.dotColor,
  textColor = typingIndicatorDefaults.textColor,
  size = typingIndicatorDefaults.size,
  className = "",
  style,
  ...props
}: TypingIndicatorProps) {
  const message = name.trim() ? `${name.trim()} is typing` : "Typing";

  return (
    <div {...props} role="status" className={`inline-flex items-center gap-2.5 ${className}`} style={style}>
      <span className="sr-only">{message}</span>
      <span
        aria-hidden="true"
        className={`inline-flex items-center ${variant === "bubble" ? "rounded-2xl rounded-bl-md shadow-sm" : ""}`}
        style={{
          gap: size * 0.6,
          padding: variant === "bubble" ? `${size * 1.4}px ${size * 1.8}px` : 0,
          backgroundColor: variant === "bubble" ? bubbleColor : "transparent",
        }}
      >
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            className="inline-block animate-bounce rounded-full motion-reduce:animate-pulse"
            style={
              {
                width: size,
                height: size,
                backgroundColor: dotColor,
                animationDuration: `${speed}ms`,
                animationDelay: `${(index * speed) / 6}ms`,
              } as CSSProperties
            }
          />
        ))}
      </span>
      {showName && (
        <span aria-hidden="true" className="text-sm" style={{ color: textColor }}>
          {message}…
        </span>
      )}
    </div>
  );
}
