import { create } from 'zustand'

export interface WifiNetwork {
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

interface LogEntry {
  id: number
  type: 'progress' | 'success' | 'error'
  message: string
  timestamp: number
}

interface WifiStore {
  networks: WifiNetwork[]
  scanning: boolean
  connecting: boolean
  scanError: string | null
  selectedNetwork: WifiNetwork | null
  pin: string
  connectionStatus: ConnectionStatus
  logs: LogEntry[]
  setNetworks: (networks: WifiNetwork[]) => void
  setScanning: (scanning: boolean) => void
  setScanError: (error: string | null) => void
  setSelectedNetwork: (network: WifiNetwork | null) => void
  setPin: (pin: string) => void
  setConnecting: (connecting: boolean) => void
  setConnectionStatus: (status: ConnectionStatus) => void
  addLog: (type: 'progress' | 'success' | 'error', message: string) => void
  clearLogs: () => void
  reset: () => void
}

let logId = 0

export const useWifiStore = create<WifiStore>((set) => ({
  networks: [],
  scanning: false,
  connecting: false,
  scanError: null,
  selectedNetwork: null,
  pin: '',
  connectionStatus: {
    connected: false,
    ssid: null,
    bssid: null,
    ipAddress: null,
    gateway: null,
    signal: null,
  },
  logs: [],

  setNetworks: (networks) => set({ networks }),

  setScanning: (scanning) => set({ scanning }),

  setScanError: (error) => set({ scanError: error }),

  setSelectedNetwork: (network) => set({ selectedNetwork: network }),

  setPin: (pin) => set({ pin }),

  setConnecting: (connecting) => set({ connecting }),

  setConnectionStatus: (status) => set({ connectionStatus: status }),

  addLog: (type, message) =>
    set((state) => ({
      logs: [
        ...state.logs,
        { id: ++logId, type, message, timestamp: Date.now() },
      ],
    })),

  clearLogs: () => set({ logs: [] }),

  reset: () =>
    set({
      connecting: false,
      connectionStatus: {
        connected: false,
        ssid: null,
        bssid: null,
        ipAddress: null,
        gateway: null,
        signal: null,
      },
      logs: [],
    }),
}))