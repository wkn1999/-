import { useEffect } from 'react'
import Header from '@/components/Header'
import NetworkList from '@/components/NetworkList'
import PinInput from '@/components/PinInput'
import StatusPanel from '@/components/StatusPanel'
import BackgroundEffect from '@/components/BackgroundEffect'
import { useWifiApi } from '@/hooks/useWifiApi'

export default function Home() {
  const { scanNetworks, fetchStatus } = useWifiApi()

  useEffect(() => {
    scanNetworks()
    fetchStatus()

    const interval = setInterval(() => {
      fetchStatus()
    }, 15000)

    return () => clearInterval(interval)
  }, [scanNetworks, fetchStatus])

  return (
    <div className="relative min-h-screen text-gray-200">
      <BackgroundEffect />
      <Header />

      <main className="relative z-10 mx-auto max-w-[1600px] px-4 py-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <div className="glass-panel neon-border order-2 overflow-hidden rounded-2xl lg:order-1">
            <NetworkList />
          </div>

          <div className="order-1 flex items-center lg:order-2">
            <div className="glass-panel neon-border-purple mx-auto w-full max-w-[400px] rounded-2xl lg:w-[360px]">
              <PinInput />
            </div>
          </div>

          <div className="glass-panel neon-border order-3 overflow-hidden rounded-2xl">
            <StatusPanel />
          </div>
        </div>
      </main>
    </div>
  )
}