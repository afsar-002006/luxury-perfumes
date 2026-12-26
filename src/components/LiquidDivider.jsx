const wave = 'M0 40 Q180 0 360 40 T720 40 T1080 40 T1440 40 T1800 40 T2160 40'
export default function LiquidDivider() {
  return (
    <div aria-hidden className="relative h-24 overflow-hidden">
      <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="h-full w-full">
        <defs><linearGradient id="liq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d6a64c" stopOpacity=".35" /><stop offset="1" stopColor="#a65c24" stopOpacity="0" /></linearGradient></defs>
        <g className="wave"><path d={`${wave} V80 H0Z`} fill="url(#liq)" /><path d={wave} fill="none" stroke="#e8d3a0" strokeOpacity=".7" strokeWidth="1" /></g>
        <g className="wave" style={{ animationDuration: '14s' }}><path d={wave} transform="translate(0 9)" fill="none" stroke="#d6a64c" strokeOpacity=".4" /></g>
      </svg>
    </div>
  )
}
