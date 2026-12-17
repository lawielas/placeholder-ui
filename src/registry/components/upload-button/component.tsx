"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type MouseEvent,
} from "react";

export type UploadButtonConfig = {
  label: string;
  uploadingLabel: string;
  doneLabel: string;
  errorLabel: string;
  accept: string;
  simulate: boolean;
  simulateDuration: number;
  barWidth: number;
  resetAfter: number;
  backgroundColor: string;
  textColor: string;
  trackColor: string;
  trackTextColor: string;
  borderRadius: number;
  paddingX: number;
  paddingY: number;
  fontSize: number;
};

export const uploadButtonDefaults: UploadButtonConfig = {
  // @pui-defaults-start
  label: "Upload file",
  uploadingLabel: "Uploading",
  doneLabel: "Uploaded",
  errorLabel: "Upload failed. Try again",
  accept: "",
  simulate: true,
  simulateDuration: 3000,
  barWidth: 280,
  resetAfter: 2500,
  backgroundColor: "#2563EB",
  textColor: "#FFFFFF",
  trackColor: "#DBEAFE",
  trackTextColor: "#1E3A8A",
  borderRadius: 999,
  paddingX: 22,
  paddingY: 12,
  fontSize: 15,
  // @pui-defaults-end
};

type UploadButtonProps = Partial<UploadButtonConfig> &
  Omit<ComponentPropsWithoutRef<"button">, "onError"> & {
    /**
     * Upload the chosen file and call `report(percent)` as it goes. Used
     * when `simulate` is off. Resolve when done; reject to show the error.
     */
    upload?: (file: File, report: (percent: number) => void) => Promise<void>;
    onComplete?: (file: File | null) => void;
    onError?: (error: unknown) => void;
  };

type Status = "idle" | "uploading" | "done" | "error";

/**
 * A button that stretches into a progress bar and fills as the file
 * uploads, then shows a check. The label is drawn twice, once over the
 * track and once over the fill, so it stays readable as the fill passes.
 * Screen readers get a progressbar and hear progress at each quarter.
 */
export function UploadButton({
  label = uploadButtonDefaults.label,
  uploadingLabel = uploadButtonDefaults.uploadingLabel,
  doneLabel = uploadButtonDefaults.doneLabel,
  errorLabel = uploadButtonDefaults.errorLabel,
  accept = uploadButtonDefaults.accept,
  simulate = uploadButtonDefaults.simulate,
  simulateDuration = uploadButtonDefaults.simulateDuration,
  barWidth = uploadButtonDefaults.barWidth,
  resetAfter = uploadButtonDefaults.resetAfter,
  backgroundColor = uploadButtonDefaults.backgroundColor,
  textColor = uploadButtonDefaults.textColor,
  trackColor = uploadButtonDefaults.trackColor,
  trackTextColor = uploadButtonDefaults.trackTextColor,
  borderRadius = uploadButtonDefaults.borderRadius,
  paddingX = uploadButtonDefaults.paddingX,
  paddingY = uploadButtonDefaults.paddingY,
  fontSize = uploadButtonDefaults.fontSize,
  upload,
  onComplete,
  onError,
  className = "",
  style,
  onClick,
  type = "button",
  ...props
}: UploadButtonProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState(0);
  const [width, setWidth] = useState<number | null>(null);
  const [milestone, setMilestone] = useState("");
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const idleWidth = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const run = useRef(0);
  const progressRef = useRef(0);

  useEffect(
    () => () => {
      run.current++;
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  function later(ms: number, task: () => void) {
    timers.current.push(setTimeout(task, ms));
  }

  function report(id: number, percent: number) {
    if (id !== run.current) return;
    const value = Math.max(progressRef.current, Math.min(100, Math.round(percent)));
    // Announce each quarter once: 25%, 50%, 75%.
    const quarter = Math.floor(value / 25);
    if (quarter > Math.floor(progressRef.current / 25) && value < 100) setMilestone(`${uploadingLabel} ${quarter * 25}%`);
    progressRef.current = value;
    setProgress(value);
  }

  function finish(id: number, ok: boolean, file: File | null, error?: unknown) {
    if (id !== run.current) return;
    progressRef.current = 100;
    setProgress(100);
    setStatus(ok ? "done" : "error");
    setMilestone(ok ? doneLabel : errorLabel);
    if (ok) onComplete?.(file);
    else onError?.(error);
    if (ok) later(resetAfter, () => reset(id));
  }

  function reset(id: number) {
    if (id !== run.current) return;
    setStatus("idle");
    progressRef.current = 0;
    setProgress(0);
    setWidth(idleWidth.current || null);
    later(500, () => id === run.current && setWidth(null));
  }

  function begin(file: File | null) {
    const id = ++run.current;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    // Stretch from the button's own width to the bar's.
    idleWidth.current = buttonRef.current?.offsetWidth ?? 0;
    setWidth(idleWidth.current || null);
    later(20, () => id === run.current && setWidth(barWidth));
    progressRef.current = 0;
    setProgress(0);
    setMilestone(`${uploadingLabel} ${file?.name ?? ""}`.trim());
    setStatus("uploading");

    if (simulate || !upload || !file) {
      // Demo progress: uneven steps that add up to `simulateDuration`.
      const steps = Math.max(8, Math.round(simulateDuration / 120));
      let elapsed = 0;
      for (let step = 1; step <= steps; step++) {
        elapsed += (simulateDuration / steps) * (0.55 + 0.9 * ((Math.sin(step * 12.9898) + 1) / 2));
        const percent = (step / steps) * 100;
        later(elapsed, () => (step === steps ? finish(id, true, file) : report(id, percent)));
      }
      return;
    }

    upload(file, (percent) => report(id, percent)).then(
      () => finish(id, true, file),
      (error: unknown) => finish(id, false, file, error),
    );
  }

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event);
    if (event.defaultPrevented || status === "uploading" || status === "done") return;
    if (simulate) begin(null);
    else inputRef.current?.click();
  }

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) begin(file);
  }

  const busy = status === "uploading";
  const showBar = status === "uploading";
  const visibleLabel =
    status === "uploading" ? `${uploadingLabel} ${progress}%` : status === "done" ? doneLabel : status === "error" ? errorLabel : label;

  const labelContent = (
    <span className="flex items-center justify-center gap-2 whitespace-nowrap tabular-nums">
      {status === "done" ? (
        <svg viewBox="0 0 24 24" width="1.1em" height="1.1em" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      ) : status !== "uploading" ? (
        <svg viewBox="0 0 24 24" width="1.1em" height="1.1em" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 16V4m0 0L7 9m5-5 5 5M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        </svg>
      ) : null}
      {visibleLabel}
    </span>
  );

  return (
    <span className="inline-flex flex-col items-center">
      <button
        {...props}
        ref={buttonRef}
        type={type}
        aria-disabled={busy || status === "done" || undefined}
        onClick={handleClick}
        className={`relative inline-flex cursor-pointer items-center justify-center overflow-hidden font-semibold transition-[width,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-4 aria-disabled:cursor-default motion-reduce:transition-none ${className}`}
        style={{
          width: width ?? undefined,
          backgroundColor: showBar ? trackColor : backgroundColor,
          color: showBar ? trackTextColor : textColor,
          borderRadius,
          padding: `${paddingY}px ${paddingX}px`,
          fontSize,
          outlineColor: backgroundColor,
          ...style,
        }}
      >
        {labelContent}
        {showBar && (
          // The fill, with a copy of the label clipped to it in the fill's text color.
          <span
            aria-hidden="true"
            data-fill=""
            className="absolute inset-0 flex items-center justify-center transition-[clip-path] duration-200 ease-linear motion-reduce:transition-none"
            style={
              {
                backgroundColor,
                color: textColor,
                clipPath: `inset(0 ${100 - progress}% 0 0)`,
              } as CSSProperties
            }
          >
            {labelContent}
          </span>
        )}
      </button>
      <input ref={inputRef} type="file" accept={accept || undefined} tabIndex={-1} aria-hidden="true" className="sr-only" onChange={handleFile} />
      {showBar && (
        <span role="progressbar" aria-label={uploadingLabel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="sr-only" />
      )}
      <span aria-live="polite" className="sr-only">
        {milestone}
      </span>
    </span>
  );
}
