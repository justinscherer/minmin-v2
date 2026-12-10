/**
 * The three arms of the minmin A/B/C experiment. The arm lives in `?arm=` so a
 * link opens straight into one; the facilitator switches it from the control
 * panel.
 */
export type Arm = 'control' | 'v1' | 'v2'

export interface ArmInfo {
  value: Arm
  label: string
  description: string
}

export const ARMS: ArmInfo[] = [
  {
    value: 'control',
    label: 'Control',
    description: 'Minerva as live in production today (logged out)',
  },
  {
    value: 'v1',
    label: 'Treatment A',
    description: 'Minimal header with search field; languages, discussions and share chips',
  },
  {
    value: 'v2',
    label: 'Treatment B',
    description: 'Treatment A plus the Good / Featured article chip',
  },
]

export const DEFAULT_ARM: Arm = 'control'

export function isArm(value: unknown): value is Arm {
  return ARMS.some((arm) => arm.value === value)
}
