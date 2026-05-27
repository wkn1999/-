import { useWifiStore } from '@/stores/wifiStore'
import { Radio, Globe, Router, Signal, Activity } from 'lucide-react'

export default function StatusPanel() {
  const connectionStatus = useWifiStore((s) => s.connectionStatus)
  const connecting = useWifiStore((s) => s.connecting)
  const logs = useWifiStore((s) => s.logs)

  const getSignalPercent = (dbm: number | null): number => {
    if (dbm === null || dbm === undefined) return 0
    const clamped = Math.max(-90, Math.min(-30, dbm))
    return Math.round(((clamped + 90) / 60) * 100)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-cyber-border/30 px-4 py-3">
        <Activity className="h-4 w-4 text-cyber-cyan" />
        <h2 className="font-display text-sm font-semibold tracking-wider text-cyber-cyan">
          连接状态
        </h2>
        <span
          className={`ml-auto h-2 w-2 rounded-full ${
            connectionStatus.connected
              ? 'bg-cyber-green shadow-[0_0_8px_rgba(0,255,136,0.6)]'
              : connecting
                ? 'bg-cyber-yellow shadow-[0_0_8px_rgba(255,204,0,0.4)] animate-pulse'
                : 'bg-gray-600'
          }`}
        />
      </div>

      <div className="space-y-3 p-4">
        <div className="rounded-xl border border-cyber-border/50 bg-cyber-surface/40 p-4">
          <div className="mb-3 flex items-center gap-2">
            <Signal className="h-3.5 w-3.5 text-gray-500" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-gray-500">
              信号强度
            </span>
          </div>
          <div className="flex items-end gap-2">
            <span className="font-display text-3xl font-bold text-cyber-cyan">
              {getSignalPercent(connectionStatus.signal)}%
            </span>
            {connectionStatus.signal !== null && (
              <span className="mb-1 font-mono text-xs text-gray-500">
                {connectionStatus.signal} dBm
              </span>
            )}
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-cyber-border/50">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyber-green via-cyber-cyan to-cyber-purple transition-all duration-500"
              style={{ width: `${getSignalPercent(connectionStatus.signal)}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-cyber-border/50 bg-cyber-surface/40 p-4">
          <div className="mb-3 flex items-center gap-2">
            <Router className="h-3.5 w-3.5 text-gray-500" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-gray-500">
              网络信息
            </span>
          </div>

          <div className="space-y-2.5">
            <InfoRow
              label="SSID"
              value={connectionStatus.ssid}
              connected={connectionStatus.connected}
            />
            <InfoRow
              label="BSSID"
              value={connectionStatus.bssid}
              connected={connectionStatus.connected}
            />
            <InfoRow
              label="IP 地址"
              value={connectionStatus.ipAddress}
              connected={connectionStatus.connected}
            />
            <InfoRow
              label="网关"
              value={connectionStatus.gateway}
              connected={connectionStatus.connected}
            />
          </div>
        </div>

        <div className="rounded-xl border border-cyber-border/50 bg-cyber-surface/40 p-4">
          <div className="mb-3 flex items-center gap-2">
            <Radio className="h-3.5 w-3.5 text-gray-500" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-gray-500">
              连接日志
            </span>
            <span className="ml-auto font-mono text-[10px] text-gray-600">
              {logs.length} 条
            </span>
          </div>

          <div className="max-h-[180px] space-y-1 overflow-y-auto">
            {logs.length === 0 ? (
              <p className="font-mono text-[11px] text-gray-600">等待连接...</p>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className={`rounded-md px-2 py-1 font-mono text-[11px] ${
                    log.type === 'error'
                      ? 'bg-cyber-red/10 text-cyber-red'
                      : log.type === 'success'
                        ? 'bg-cyber-green/10 text-cyber-green'
                        : 'bg-cyber-cyan/5 text-cyber-cyan'
                  }`}
                >
                  <span className="mr-2 text-[9px] opacity-60">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                  {log.message}
                </div>
              ))
            )}
          </div>
        </div>

        {connecting && (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-cyber-yellow/30 bg-cyber-yellow/5 p-3">
            <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyber-yellow" />
            <span className="font-mono text-[11px] text-cyber-yellow">
              WPS 连接进行中...
            </span>
          </div>
        )}
      </div>

      <div className="mt-auto border-t border-cyber-border/30 px-4 py-2">
        <Globe className="inline-block h-3 w-3 text-gray-600" />{' '}
        <span className="font-mono text-[10px] text-gray-600">
          {connectionStatus.connected ? '网络已连接' : '等待连接'}
        </span>
      </div>
    </div>
  )
}

function InfoRow({
  label,
  value,
  connected,
}: {
  label: string
  value: string | null
  connected: boolean
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="font-mono text-[10px] uppercase tracking-wider text-gray-500">
        {label}
      </span>
      <span
        className={`font-mono text-xs ${
          value
            ? connected
              ? 'text-gray-200'
              : 'text-gray-500'
            : 'text-gray-600'
        }`}
      >
        {value || '---'}
      </span>
    </div>
  )
}