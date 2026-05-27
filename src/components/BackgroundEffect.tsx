export default function BackgroundEffect() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-grid" />
      <div className="absolute inset-0 bg-data-flow" />

      <div className="absolute left-1/4 top-1/4 h-64 w-64 rounded-full bg-cyber-cyan/5 blur-[100px]" />
      <div className="absolute bottom-1/3 right-1/4 h-80 w-80 rounded-full bg-cyber-purple/5 blur-[120px]" />

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,240,255,0.02)_0%,transparent_70%)]" />
    </div>
  )
}