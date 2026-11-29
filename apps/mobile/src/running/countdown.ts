export function runCountdown(
  seconds: number,
  signal: AbortSignal,
  onTick: (remaining: number) => void,
): Promise<boolean> {
  if (signal.aborted) return Promise.resolve(false);
  if (seconds <= 0) return Promise.resolve(true);
  return new Promise((resolve) => {
    let remaining = seconds;
    onTick(remaining);
    const finish = (start: boolean) => {
      clearInterval(timer);
      signal.removeEventListener("abort", cancel);
      resolve(start);
    };
    const cancel = () => finish(false);
    const timer = setInterval(() => {
      remaining -= 1;
      onTick(remaining);
      if (remaining === 0) finish(true);
    }, 1000);
    signal.addEventListener("abort", cancel, { once: true });
  });
}
