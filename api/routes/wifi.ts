import { Router, type Request, type Response } from 'express'
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)
const router = Router()

interface WifiNetwork {
  ssid: string
  bssid: string
  signal: number
  frequency: string
  flags: string
  wps: boolean
}

interface ConnectionStatus {
  connected: boolean
  ssid: string | null
  bssid: string | null
  ipAddress: string | null
  gateway: string | null
  signal: number | null
}

function parseScanResult(raw: string): WifiNetwork[] {
  const networks: WifiNetwork[] = []
  const lines = raw.split('\n')
  let current: Partial<WifiNetwork> = {}

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) continue

    const bssidMatch = trimmed.match(/^([0-9a-fA-F:]{17})\s/)
    if (bssidMatch) {
      if (current.bssid) {
        networks.push({
          ssid: current.ssid || '<隐藏网络>',
          bssid: current.bssid,
          signal: current.signal || 0,
          frequency: current.frequency || '未知',
          flags: current.flags || '',
          wps: (current.flags || '').includes('WPS'),
        })
      }
      const parts = trimmed.split('\t')
      current = {
        bssid: parts[0],
        frequency: parts[1] || '未知',
        signal: parseInt(parts[2], 10) || 0,
        flags: parts[3] || '',
        ssid: parts[4] || '',
      }
    }
  }

  if (current.bssid) {
    networks.push({
      ssid: current.ssid || '<隐藏网络>',
      bssid: current.bssid,
      signal: current.signal || 0,
      frequency: current.frequency || '未知',
      flags: current.flags || '',
      wps: (current.flags || '').includes('WPS'),
    })
  }

  return networks.sort((a, b) => b.signal - a.signal)
}

function parseStatus(raw: string): ConnectionStatus {
  const result: ConnectionStatus = {
    connected: false,
    ssid: null,
    bssid: null,
    ipAddress: null,
    gateway: null,
    signal: null,
  }

  const lines = raw.split('\n')
  for (const line of lines) {
    const [key, ...valueParts] = line.split('=')
    const value = valueParts.join('=').trim()

    switch (key.trim()) {
      case 'wpa_state':
        result.connected = value === 'COMPLETED'
        break
      case 'ssid':
        result.ssid = value || null
        break
      case 'bssid':
        result.bssid = value || null
        break
      case 'ip_address':
        result.ipAddress = value || null
        break
    }
  }

  return result
}

function getWifiInterface(): string {
  return process.env.WIFI_INTERFACE || 'wlan0'
}

function sanitizeParam(param: string): string {
  return param.replace(/[;&|`$()\\"'<>{}[\]]/g, '')
}

router.get('/scan', async (_req: Request, res: Response): Promise<void> => {
  try {
    const iface = getWifiInterface()
    const sanitizedIface = sanitizeParam(iface)

    try {
      await execAsync(`wpa_cli -i ${sanitizedIface} scan`)
      await new Promise((resolve) => setTimeout(resolve, 3000))
    } catch {
      res.json({
        success: true,
        networks: [],
        message: '无法执行 Wi-Fi 扫描，请确认 wpa_supplicant 已运行且网卡可用',
      })
      return
    }

    const { stdout } = await execAsync(`wpa_cli -i ${sanitizedIface} scan_results`)
    const networks = parseScanResult(stdout)

    res.json({
      success: true,
      networks,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '扫描失败'
    res.status(500).json({
      success: false,
      error: message,
      networks: [],
    })
  }
})

router.post('/connect', async (req: Request, res: Response): Promise<void> => {
  try {
    const { pin } = req.body

    if (!pin || !/^\d{8}$/.test(pin)) {
      res.status(400).json({
        success: false,
        message: 'PIN 码必须为 8 位数字',
      })
      return
    }

    const sanitizedPin = sanitizeParam(pin)
    const iface = getWifiInterface()
    const sanitizedIface = sanitizeParam(iface)

    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')
    res.setHeader('X-Accel-Buffering', 'no')

    const sendEvent = (type: string, message: string) => {
      res.write(`data: ${JSON.stringify({ type, message, timestamp: Date.now() })}\n\n`)
    }

    sendEvent('progress', '正在通过 WPS PIN 方式连接...')

    try {
      const { stdout, stderr } = await execAsync(
        `wpa_cli -i ${sanitizedIface} wps_pin any ${sanitizedPin}`,
        { timeout: 30000 },
      )

      if (stderr && stderr.includes('FAIL')) {
        sendEvent('error', `连接失败: ${stderr.trim()}`)
      } else {
        sendEvent('progress', `WPS PIN 连接请求已发送: ${stdout.trim()}`)
        sendEvent('progress', '等待 Wi-Fi 连接建立...')

        await new Promise((resolve) => setTimeout(resolve, 5000))

        const { stdout: statusOut } = await execAsync(`wpa_cli -i ${sanitizedIface} status`)
        const status = parseStatus(statusOut)

        if (status.connected) {
          sendEvent('success', `成功连接到 Wi-Fi 网络: ${status.ssid}`)
        } else {
          sendEvent('progress', '连接仍在建立中，请稍候...')
          await new Promise((resolve) => setTimeout(resolve, 5000))
          const { stdout: retryStatus } = await execAsync(`wpa_cli -i ${sanitizedIface} status`)
          const retry = parseStatus(retryStatus)
          if (retry.connected) {
            sendEvent('success', `成功连接到 Wi-Fi 网络: ${retry.ssid}`)
          } else {
            sendEvent('error', 'WPS 连接超时，请检查 PIN 码是否正确并重试')
          }
        }
      }
    } catch (execError: unknown) {
      const message = execError instanceof Error ? execError.message : '连接执行失败'
      sendEvent('error', `连接过程出错: ${message}`)
    }

    res.end()
  } catch (error: unknown) {
    if (!res.headersSent) {
      const message = error instanceof Error ? error.message : '连接失败'
      res.status(500).json({
        success: false,
        message,
      })
    }
  }
})

router.get('/status', async (_req: Request, res: Response): Promise<void> => {
  try {
    const iface = getWifiInterface()
    const sanitizedIface = sanitizeParam(iface)

    const { stdout: statusRaw } = await execAsync(`wpa_cli -i ${sanitizedIface} status`)
    const status = parseStatus(statusRaw)

    let signalStr: string | null = null
    let gateway: string | null = null

    if (status.connected) {
      try {
        const { stdout: sigOut } = await execAsync(`wpa_cli -i ${sanitizedIface} signal_poll`)
        const sigMatch = sigOut.match(/RSSI=(-\d+)/)
        if (sigMatch) {
          status.signal = parseInt(sigMatch[1], 10)
        }
      } catch {
        status.signal = null
      }

      try {
        const { stdout: routeOut } = await execAsync(`ip route | grep default | grep ${sanitizedIface}`)
        const gwMatch = routeOut.match(/via\s+(\S+)/)
        if (gwMatch) {
          gateway = gwMatch[1]
        }
      } catch {
        gateway = null
      }
    }

    res.json({
      success: true,
      connected: status.connected,
      ssid: status.ssid,
      bssid: status.bssid,
      ipAddress: status.ipAddress,
      gateway,
      signal: status.signal,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '获取状态失败'
    res.json({
      success: false,
      connected: false,
      ssid: null,
      bssid: null,
      ipAddress: null,
      gateway: null,
      signal: null,
      error: message,
    })
  }
})

export default router