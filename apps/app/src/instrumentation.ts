export async function register() {
  // POLLER=off: a second dev server next to the Docker app must not poll the same jobs twice.
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.POLLER !== "off") {
    const { startPoller } = await import("./lib/poller");
    startPoller();
  }
}
