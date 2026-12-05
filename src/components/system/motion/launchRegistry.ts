/**
 * Tiny module-level registry that lets windows know where they came from / where they go.
 * Dock items register their DOM node; launchers note the pointer origin of the click.
 */
export interface Point {
  x: number;
  y: number;
}

const dockItems = new Map<string, HTMLElement>();
let pending: { appType: string; point: Point; at: number } | null = null;

export function registerDockItem(appType: string, element: HTMLElement | null) {
  if (element) dockItems.set(appType, element);
  else dockItems.delete(appType);
}

/** Centre of the dock icon for an app type, in viewport coordinates. */
export function dockTarget(appType: string): Point | null {
  const element = dockItems.get(appType);
  if (!element) return null;
  const rect = element.getBoundingClientRect();
  if (!rect.width) return null;
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

export function noteLaunch(appType: string, point: Point) {
  pending = { appType, point, at: performance.now() };
}

export function noteLaunchFromElement(appType: string, element: Element | null) {
  if (!element) return;
  const rect = element.getBoundingClientRect();
  noteLaunch(appType, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
}

/** Origin for a freshly opened window: the last explicit launch, else the app's dock icon. */
export function resolveOrigin(appType: string): Point | null {
  if (pending && pending.appType === appType && performance.now() - pending.at < 1500) {
    const point = pending.point;
    pending = null;
    return point;
  }
  return dockTarget(appType);
}
