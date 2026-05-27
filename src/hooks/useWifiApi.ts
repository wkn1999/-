import { useCallback } from 'react'
import { useWifiStore } from '@/stores/wifiStore'

export function useWifiApi() {
  const {
    setNetworks,
    setScanning,
    setScanError,
    setConnecting,
    setConnectionStatus,
    addLog,
    clearLogs,
  } = useWifiStore()

  const scanNetworks = useCallback(async () => {
    setScanning(true)
    setScanError(null)
    try {
      const res = await fetch('/api/wifi/scan')
      const data = await res.json()
      if (data.success) {
        setNetworks(data.networks || [])
      } else {
        setScanError(data.error || '扫描失败')
      }
    } catch {
      setScanError('网络请求失败，请检查服务是否运行')
    } finally {
      setScanning(false)
    }
  }, [setNetworks, setScanning, setScanError])

  const connectWithPin = useCallback(
    async (pin: string, onComplete?: () => void) => {
      setConnecting(true)
      clearLogs()
      addLog('progress', '开始 WPS PIN 连接流程...')

      try {
        const res = await fetch('/api/wifi/connect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pin }),
        })

        if (!res.ok) {
          const data = await res.json()
          addLog('error', data.message || '连接请求失败')
          setConnecting(false)
          onComplete?.()
          return
        }

        const reader = res.body?.getReader()
        if (!reader) {
          addLog('error', '无法读取连接流')
          setConnecting(false)
          onComplete?.()
          return
        }

        const decoder = new TextDecoder()
        let buffer = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() || ''

          for (const line of lines) {
            const trimmed = line.trim()
            if (trimmed.startsWith('data: ')) {
              try {
                const event = JSON.parse(trimmed.slice(6))
                addLog(event.type, event.message)
                if (event.type === 'success') {
                  await fetchStatus()
                }
              } catch {
                // ignore parse errors
              }
            }
          }
        }
      } catch {
        addLog('error', '连接过程发生网络错误')
      } finally {
        setConnecting(false)
        onComplete?.()
      }
    },
    [setConnecting, clearLogs, addLog],
  )

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/wifi/status')
      const data = await res.json()
      if (data.success || data.connected !== undefined) {
        setConnectionStatus({
          connected: data.connected,
          ssid: data.ssid || null,
          bssid: data.bssid || null,
          ipAddress: data.ipAddress || null,
          gateway: data.gateway || null,
          signal: data.signal || null,
        })
      }
    } catch {
      // silent fail for status polling
    }
  }, [setConnectionStatus])

  return { scanNetworks, connectWithPin, fetchStatus }
}