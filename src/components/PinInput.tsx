import { useState, useRef, useEffect } from 'react'
import { Key, Loader2, ArrowRight } from 'lucide-react'
import { useWifiStore } from '@/stores/wifiStore'
import { useWifiApi } from '@/hooks/useWifiApi'

export default function PinInput() {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const connecting = useWifiStore((s) => s.connecting)
  const selectedNetwork = useWifiStore((s) => s.selectedNetwork)
  const { connectWithPin } = useWifiApi()

  useEffect(() => {
    if (!connecting) {
      inputRef.current?.focus()
    }
  }, [connecting])

  const handlePinChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 8)
    setPin(digits)
    setError('')
  }

  const handleConnect = async () => {
    if (pin.length !== 8) {
      setError('PIN 码必须为 8 位数字')
      return
    }
    setError('')
    await connectWithPin(pin)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !connecting && pin.length === 8) {
      handleConnect()
    }
  }

  return (
    <div className="flex flex-col items-center gap-6 px-6 py-8">
      <div className="flex flex-col items-center gap-2">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyber-cyan/30 bg-cyber-cyan/5 shadow-[0_0_20px_rgba(0,240,255,0.1)]">
          <Key className="h-6 w-6 text-cyber-cyan" />
        </div>
        <h2 className="font-display text-sm font-semibold tracking-widest text-cyber-cyan neon-text-cyan">
          WPS PIN 连接
        </h2>
        <p className="text-center font-mono text-[11px] text-gray-500">
          输入路由器的 8 位 WPS PIN 码
        </p>
      </div>

      {selectedNetwork && (
        <div className="rounded-lg border border-cyber-purple/20 bg-cyber-purple/5 px-4 py-2">
          <span className="font-mono text-[11px] text-cyber-purple">
            目标: {selectedNetwork.ssid}
          </span>
        </div>
      )}

      <div className="relative w-full max-w-[320px]">
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            inputMode="numeric"
            maxLength={8}
            value={pin}
            onChange={(e) => handlePinChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={connecting}
            placeholder="00000000"
            className="w-full rounded-xl border border-cyber-cyan/30 bg-cyber-bg/80 px-4 py-4 text-center font-mono text-2xl tracking-[0.5em] text-cyber-cyan placeholder-gray-700 outline-none transition-all focus:border-cyber-cyan/60 focus:shadow-[0_0_20px_rgba(0,240,255,0.15)] disabled:opacity-50"
          />

          <div className="pointer-events-none absolute bottom-0 left-4 right-4 flex justify-between">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className={`h-0.5 w-5 rounded-full transition-colors ${
                  i < pin.length ? 'bg-cyber-cyan shadow-[0_0_6px_rgba(0,240,255,0.5)]' : 'bg-gray-700'
                }`}
                style={{ marginBottom: '-4px' }}
              />
            ))}
          </div>
        </div>

        {error && (
          <p className="mt-2 text-center font-mono text-[11px] text-cyber-red">
            {error}
          </p>
        )}
      </div>

      <button
        onClick={handleConnect}
        disabled={connecting || pin.length !== 8}
        className="group relative flex items-center gap-2 overflow-hidden rounded-xl border border-cyber-cyan/40 bg-cyber-cyan/10 px-8 py-3 font-display text-sm font-semibold tracking-wider text-cyber-cyan transition-all hover:border-cyber-cyan/80 hover:bg-cyber-cyan/20 hover:shadow-[0_0_25px_rgba(0,240,255,0.3)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:shadow-none"
      >
        {connecting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            连接中...
          </>
        ) : (
          <>
            开始连接
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </>
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-cyber-cyan/0 via-cyber-cyan/5 to-cyber-cyan/0 opacity-0 transition-opacity group-hover:opacity-100" />
      </button>
    </div>
  )
}