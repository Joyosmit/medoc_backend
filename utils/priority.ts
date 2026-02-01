export const PRIORITY_MAP: Record<string, number> = {
  EMERGENCY: 1,
  PAID_PRIORITY: 2,
  FOLLOW_UP: 3,
  ONLINE: 4,
  WALK_IN: 5
};

export function getPriority(source: string): number {
  return PRIORITY_MAP[source] ?? 5;
}
