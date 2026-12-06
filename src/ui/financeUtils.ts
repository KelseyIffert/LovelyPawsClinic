export const estimateDemand = (index: number): number => Math.max(0.5, Math.min(1.15, 1.18 - index * 0.18))
