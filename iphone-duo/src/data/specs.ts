/**
 * Only characteristics visible in the supplied product photography are
 * stated as facts. Everything else is marked as not yet announced.
 */
export type SpecGroup = { title: string; rows: { label: string; value: string; note?: string }[] }

export const TBA = 'To be announced'

export const specs: SpecGroup[] = [
  {
    title: 'Display',
    rows: [
      { label: 'Inner display', value: 'Foldable, near edge-to-edge, opens flat' },
      { label: 'Cover display', value: 'Always-available exterior display beside the cameras' },
      { label: 'Resolution and brightness', value: TBA },
    ],
  },
  {
    title: 'Design',
    rows: [
      { label: 'Form', value: 'Book-style fold with a single continuous hinge' },
      { label: 'Materials', value: 'Glass back with a polished metal band' },
      { label: 'Finish', value: 'White' },
      { label: 'Dimensions and weight', value: TBA },
    ],
  },
  {
    title: 'Camera',
    rows: [
      { label: 'Rear system', value: 'Dual camera with flash, in a horizontal plateau' },
      { label: 'Front camera', value: 'Inner-display camera; cover display enables selfies on the rear cameras' },
      { label: 'Sensors and apertures', value: TBA },
    ],
  },
  { title: 'Chip', rows: [{ label: 'Processor', value: TBA }] },
  { title: 'Battery', rows: [{ label: 'Capacity and video playback', value: TBA }] },
  { title: 'Storage', rows: [{ label: 'Configurations', value: TBA }] },
  { title: 'Connectivity', rows: [{ label: 'Cellular, Wi‑Fi and Bluetooth', value: TBA }] },
  {
    title: 'In the box',
    rows: [{ label: 'Accessories', value: 'Optional fitted case shown in sand', note: 'Sold separately' }],
  },
]
