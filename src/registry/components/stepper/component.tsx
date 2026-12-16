"use client";

import { useState, type ComponentPropsWithoutRef } from "react";

export type StepperConfig = {
  steps: string;
  currentStep: number;
  orientation: "horizontal" | "vertical";
  showControls: boolean;
  activeColor: string;
  activeTextColor: string;
  inactiveColor: string;
  labelColor: string;
  size: number;
};

export const stepperDefaults: StepperConfig = {
  // @pui-defaults-start
  steps: "Account, Profile, Billing, Done",
  currentStep: 1,
  orientation: "horizontal",
  showControls: true,
  activeColor: "#6D28D9",
  activeTextColor: "#FFFFFF",
  inactiveColor: "#D6D3D1",
  labelColor: "#292524",
  size: 36,
  // @pui-defaults-end
};

type StepperProps = Partial<StepperConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "onChange"> & {
    /** Controlled step index. Omit to let the stepper manage it. */
    step?: number;
    onStepChange?: (step: number) => void;
  };

/**
 * Multi-step progress: completed steps get a check, the current step is
 * marked aria-current="step", and the connector fills as you advance.
 */
export function Stepper({
  steps: stepsText = stepperDefaults.steps,
  currentStep = stepperDefaults.currentStep,
  orientation = stepperDefaults.orientation,
  showControls = stepperDefaults.showControls,
  activeColor = stepperDefaults.activeColor,
  activeTextColor = stepperDefaults.activeTextColor,
  inactiveColor = stepperDefaults.inactiveColor,
  labelColor = stepperDefaults.labelColor,
  size = stepperDefaults.size,
  step: stepProp,
  onStepChange,
  className = "",
  style,
  ...props
}: StepperProps) {
  const steps = stepsText.split(",").map((step) => step.trim()).filter(Boolean);
  const [internal, setInternal] = useState(Math.min(currentStep, steps.length - 1));
  const current = Math.min(stepProp ?? internal, steps.length - 1);
  const vertical = orientation === "vertical";

  function go(next: number) {
    const clamped = Math.max(0, Math.min(steps.length - 1, next));
    if (stepProp === undefined) setInternal(clamped);
    onStepChange?.(clamped);
  }

  return (
    <div {...props} className={`w-full max-w-xl space-y-6 ${className}`} style={style}>
      <ol aria-label="Progress" className={`flex ${vertical ? "flex-col" : "items-start"}`}>
        {steps.map((label, index) => {
          const done = index < current;
          const active = index === current;
          const last = index === steps.length - 1;
          return (
            <li
              key={`${label}-${index}`}
              aria-current={active ? "step" : undefined}
              // Labels sit under their circles: left-aligned, the last one right-aligned.
              className={`relative flex ${vertical ? "gap-3 pb-6 last:pb-0" : "flex-1 flex-col items-start text-left last:flex-none last:items-end last:text-right"}`}
            >
              <div className={`flex items-center ${vertical ? "flex-col self-stretch" : "w-full"}`}>
                <span
                  className="relative z-10 grid shrink-0 place-items-center rounded-full border-2 text-sm font-semibold transition-colors duration-300 motion-reduce:transition-none"
                  style={{
                    width: size,
                    height: size,
                    borderColor: done || active ? activeColor : inactiveColor,
                    backgroundColor: done ? activeColor : "transparent",
                    color: done ? activeTextColor : active ? activeColor : labelColor,
                    boxShadow: active ? `0 0 0 4px color-mix(in srgb, ${activeColor} 18%, transparent)` : undefined,
                  }}
                >
                  {done ? (
                    <svg viewBox="0 0 24 24" width={size * 0.5} height={size * 0.5} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  ) : (
                    index + 1
                  )}
                </span>
                {!last && (
                  <span
                    aria-hidden="true"
                    className={`relative overflow-hidden rounded-full ${vertical ? "my-1 w-0.5 flex-1" : "mx-2 h-0.5 flex-1"}`}
                    style={{ backgroundColor: inactiveColor, minHeight: vertical ? 16 : undefined }}
                  >
                    <span
                      className="absolute inset-0 transition-transform duration-500 ease-out motion-reduce:transition-none"
                      style={{
                        backgroundColor: activeColor,
                        transformOrigin: vertical ? "top" : "left",
                        transform: done ? "scale(1)" : vertical ? "scaleY(0)" : "scaleX(0)",
                      }}
                    />
                  </span>
                )}
              </div>
              <span
                className={`text-sm ${active ? "font-semibold" : "font-medium"} ${vertical ? "pt-1.5" : "mt-2"}`}
                style={{ color: labelColor }}
              >
                {label}
                <span className="sr-only">{done ? " (completed)" : active ? " (current step)" : ""}</span>
              </span>
            </li>
          );
        })}
      </ol>

      {showControls && (
        <div className="flex justify-between gap-3">
          <button
            type="button"
            onClick={() => go(current - 1)}
            disabled={current === 0}
            className="cursor-pointer rounded-lg border px-4 py-2 text-sm font-medium transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
            style={{ borderColor: inactiveColor, color: labelColor, outlineColor: activeColor }}
          >
            Back
          </button>
          <button
            type="button"
            onClick={() => go(current + 1)}
            disabled={current === steps.length - 1}
            className="cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
            style={{ backgroundColor: activeColor, color: activeTextColor, outlineColor: activeColor }}
          >
            {current >= steps.length - 2 ? "Finish" : "Next"}
          </button>
        </div>
      )}
    </div>
  );
}
