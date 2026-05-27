import { Wifi, WifiOff } from 'lucide-react'
import { useWifiStore } from '@/stores/wifiStore'

export default function Header() {
  const connectionStatus = useWifiStore((s) => s.connectionStatus)

  return (
    <header className="relative z-10 border-b border-cyber-border/50 bg-cyber-bg/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyber-cyan/30 bg-cyber-cyan/5">
            <Wifi className="h-5 w-5 text-cyber-cyan" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-wider text-cyber-cyan neon-text-cyan">
              Wi-FI<span className="text-cyber-purple neon-text-purple">PIN</span>
            </h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500">
              WPS Connection Tool
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-2 text-xs text-gray-400 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-cyber-green shadow-[0_0_6px_rgba(0,255,136,0.6)]" />
            SYSTEM ONLINE
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-cyber-border/50 bg-cyber-surface/60 px-3 py-1.5">
            {connectionStatus.connected ? (
              <>
                <Wifi className="h-3.5 w-3.5 text-cyber-green" />
                <span className="font-mono text-xs text-cyber-green neon-text-green">
                  {connectionStatus.ssid || '已连接'}
                </span>
              </>
            ) : (
              <>
                <WifiOff className="h-3.5 w-3.5 text-gray-500" />
                <span className="font-mono text-xs text-gray-500">未连接</span>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}