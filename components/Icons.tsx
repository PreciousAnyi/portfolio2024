// Line icons drawn to match the weight and rounding of the iOS set
const paths = {
  back: 'M15 4 7 12l8 8', next: 'm9 4 8 8-8 8', close: 'M6 6l12 12M18 6 6 18', down: 'm6 9 6 6 6-6', up: 'm6 15 6-6 6 6',
  home: 'M4 11.2 12 4.5l8 6.700V18a2 2 0 0 1-2 2h-3.500v-5.500h-5V20H6a2 2 0 0 1-2-2Z',
  filter: 'M4 7h16M7 12h10M10 17h4', check: 'm5 12.500 4.500 4.500L19 7', plus: 'M12 5v14M5 12h14',
  download: 'M12 4v11m-4.500-4L12 15.500 16.500 11M5 19.500h14', open: 'M14 4.500h5.500V10M19 5l-8 8M17 14v3.500a2 2 0 0 1-2 2H6.500a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2H10',
  list: 'M9 6.500h11M9 12h11M9 17.500h11M4.500 6.500h.01M4.500 12h.01M4.500 17.500h.01',
  sound: 'M4.500 9.500v5H8l4.500 4v-13L8 9.500ZM16 9a4.200 4.200 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11',
  mute: 'M4.500 9.500v5H8l4.500 4v-13L8 9.500ZM16.500 9.500l5 5M21.500 9.500l-5 5',
  send: 'M12 19V5.500M6 11l6-6 6 6', book: 'M12 6.500C10 5 7 4.500 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500ZM12 6.500v13',
  share: 'M12 15V4M8 7.500 12 3.500l4 4M7 11H6a1.500 1.500 0 0 0-1.500 1.500V19A1.500 1.500 0 0 0 6 20.500h12a1.500 1.500 0 0 0 1.500-1.500v-6.500A1.500 1.500 0 0 0 18 11h-1',
  eye: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12ZM12 14.800a2.800 2.800 0 1 0 0-5.600 2.800 2.800 0 0 0 0 5.600Z',
  hide: 'M4 4l16 16M9.500 5.800A9 9 0 0 1 12 5.500c6 0 9.500 6.500 9.500 6.500a17 17 0 0 1-3 3.700M6.300 7.700A16 16 0 0 0 2.500 12S6 18.500 12 18.500c1.600 0 3-.4 4.200-1',
  trash: 'M4.500 7h15M9.500 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2M6.500 7l.8 11.600A1.500 1.500 0 0 0 8.800 20h6.400a1.500 1.500 0 0 0 1.500-1.400L17.500 7M10 11v5M14 11v5',
}
export type IconName = keyof typeof paths
export const Icon = ({ name, size = 22, weight = 2.1 }: { name: IconName; size?: number; weight?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
)
