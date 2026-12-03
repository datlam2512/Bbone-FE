const base =
  'inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition duration-200 active:scale-95 disabled:pointer-events-none disabled:opacity-45'

export const buttonStyles = {
  primary: `${base} bg-brand-600 text-white shadow-md shadow-brand-200 hover:-translate-y-0.5 hover:bg-brand-700`,
  ghost: `${base} border border-brand-200 bg-white text-brand-700 hover:bg-brand-50`,
  danger: `${base} bg-red-600 text-white shadow-md shadow-red-200 hover:bg-red-700`,
  chip: 'rounded-full border border-brand-200 bg-white px-3.5 py-1.5 text-sm text-brand-700 transition duration-200 hover:-translate-y-0.5 hover:border-brand-500 hover:bg-brand-50 active:scale-95',
}
