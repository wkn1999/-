import { Wifi, Lock, Shield, Zap } from 'lucide-react'
import { useWifiStore, type WifiNetwork } from '@/stores/wifiStore'
import { useWifiApi } from '@/hooks/useWifiApi'

function getSignalBars(signal: number): number {
  if (signal >= -50) return 4
  if (signal >= -60) return 3
  if (signal >= -70) return 2
  if (signal >= -80) return 1
  return 0
}

function getSignalColor(signal: number): string {
  if (signal >= -50) return 'text-cyber-green'
  if (signal >= -65) return 'text-cyber-cyan'
  if (signal >= -75) return 'text-cyber-yellow'
  return 'text-cyber-red'
}

function getFrequencyLabel(freq: string): string {
  const num = parseInt(freq, 10)
  if (num >= 5000) return '5GHz'
  if (num >= 2400) return '2.4GHz'
  return freq
}

function hasEncryption(flags: string): boolean {
  return flags.includes('WPA') || flags.includes('WEP') || flags.includes('WPS')
}

export default function NetworkList() {
  const networks = useWifiStore((s) => s.networks)
  const scanning = useWifiStore((s) => s.scanning)
  const selectedNetwork = useWifiStore((s) => s.selectedNetwork)
  const setSelectedNetwork = useWifiStore((s) => s.setSelectedNetwork)
  const { scanNetworks } = useWifiApi()

  const handleSelect = (network: WifiNetwork) => {
    setSelectedNetwork(
      selectedNetwork?.bssid === network.bssid ? null : network,
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-cyber-border/30 px-4 py-3">
        <h2 className="flex items-center gap-2 font-display text-sm font-semibold tracking-wider text-cyber-cyan">
          <Wifi className="h-4 w-4" />
          可用网络
        </h2>
        <button
          onClick={scanNetworks}
          disabled={scanning}
          className="flex items-center gap-1.5 rounded-md border border-cyber-cyan/30 bg-cyber-cyan/5 px-3 py-1 text-xs text-cyber-cyan transition-all hover:border-cyber-cyan/60 hover:bg-cyber-cyan/10 disabled:opacity-50"
        >
          <Zap className={`h-3 w-3 ${scanning ? 'animate-pulse' : ''}`} />
          {scanning ? '扫描中...' : '扫描'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {scanning && networks.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-3 py-12">
            <div className="relative flex h-16 w-16 items-center justify-center">
              <div className="absolute h-full w-full animate-scan rounded-full border border-cyber-cyan/50" />
              <div className="absolute h-3/4 w-3/4 animate-scan rounded-full border border-cyber-cyan/30 [animation-delay:0.5s]" />
              <div className="absolute h-1/2 w-1/2 animate-scan rounded-full border border-cyber-cyan/20 [animation-delay:1s]" />
              <Wifi className="relative z-10 h-5 w-5 text-cyber-cyan" />
            </div>
            <span className="font-mono text-xs text-gray-500">
              正在扫描 Wi-Fi 网络...
            </span>
          </div>
        )}

        {!scanning && networks.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 py-12">
            <Wifi className="h-8 w-8 text-gray-600" />
            <span className="font-mono text-xs text-gray-500">
              暂无网络，点击扫描按钮搜索
            </span>
          </div>
        )}

        <div className="space-y-0.5 p-2">
          {networks.map((network) => {
            const bars = getSignalBars(network.signal)
            const signalColor = getSignalColor(network.signal)
            const isSelected = selectedNetwork?.bssid === network.bssid
            const encrypted = hasEncryption(network.flags)

            return (
              <button
                key={network.bssid}
                onClick={() => handleSelect(network)}
                className={`group w-full rounded-lg border px-3 py-2.5 text-left transition-all duration-200 ${
                  isSelected
                    ? 'border-cyber-cyan/50 bg-cyber-cyan/5 shadow-[0_0_15px_rgba(0,240,255,0.1)]'
                    : 'border-transparent hover:border-cyber-border/60 hover:bg-cyber-surface/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex shrink-0 items-end gap-0.5">
                      {[0, 1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className={`w-0.5 rounded-sm transition-colors ${
                            i < bars ? signalColor : 'bg-gray-700'
                          }`}
                          style={{ height: `${6 + i * 3}px` }}
                        />
                      ))}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-mono text-[13px] text-gray-200 group-hover:text-white">
                          {network.ssid}
                        </span>
                        {encrypted && (
                          <Lock className="h-3 w-3 shrink-0 text-gray-500" />
                        )}
                        {network.wps && (
                          <span className="shrink-0 rounded border border-cyber-purple/40 bg-cyber-purple/10 px-1 py-0 text-[9px] text-cyber-purple">
                            WPS
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono text-[11px] text-gray-500">
                      {getFrequencyLabel(network.frequency)}
                    </span>
                    <span className={`font-mono text-[11px] ${signalColor}`}>
                      {network.signal} dBm
                    </span>
                    {isSelected && (
                      <Shield className="h-3.5 w-3.5 text-cyber-cyan" />
                    )}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {networks.length > 0 && (
        <div className="border-t border-cyber-border/30 px-4 py-2">
          <span className="font-mono text-[10px] text-gray-600">
            共 {networks.length} 个网络
          </span>
        </div>
      )}
    </div>
  )
}