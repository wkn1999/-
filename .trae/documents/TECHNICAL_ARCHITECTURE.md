## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层"
        A["React 单页应用"]
        A1["Wi-Fi 列表组件"]
        A2["PIN 输入组件"]
        A3["状态面板组件"]
    end

    subgraph "后端层"
        B["Express API 服务"]
        B1["/api/wifi/scan - 扫描网络"]
        B2["/api/wifi/connect - PIN 连接"]
        B3["/api/wifi/status - 连接状态"]
    end

    subgraph "系统层"
        C["wpa_cli 命令行工具"]
        D["wpa_supplicant 守护进程"]
        E["Wi-Fi 网卡驱动"]
    end

    A --> B
    B --> C
    C --> D
    D --> E
```

## 2. 技术选型

- **前端**：React@18 + TailwindCSS@3 + Vite
- **初始化工具**：Vite（react 模板）
- **后端**：Express@4 + child_process（Node.js 内置）
- **数据库**：无需数据库，会话状态存储在内存中
- **实时通信**：Server-Sent Events (SSE) 用于推送连接状态更新

## 3. 路由定义

| 路由 | 说明 |
|------|------|
| `/` | 首页，Wi-Fi 扫描与 PIN 连接主界面 |

## 4. API 定义

```typescript
// GET /api/wifi/scan
interface ScanResponse {
  success: boolean;
  networks: {
    ssid: string;
    bssid: string;
    signal: number;      // 信号强度 dBm
    frequency: string;   // 频率 (2.4GHz / 5GHz)
    flags: string;       // 加密类型标识
    wps: boolean;        // 是否支持 WPS
  }[];
  error?: string;
}

// POST /api/wifi/connect
interface ConnectRequest {
  pin: string;      // 8位 WPS PIN 码
  interface: string; // 无线网卡接口名 (如 wlan0)
}

interface ConnectResponse {
  success: boolean;
  message: string;
  error?: string;
}

// GET /api/wifi/status
interface StatusResponse {
  success: boolean;
  connected: boolean;
  ssid?: string;
  bssid?: string;
  ipAddress?: string;
  gateway?: string;
  signal?: number;
  error?: string;
}

// GET /api/wifi/connect/stream (SSE)
// 实时推送连接进度事件
interface ConnectEvent {
  type: 'progress' | 'success' | 'error';
  message: string;
  timestamp: number;
}
```

## 5. 服务端架构

```mermaid
graph TD
    subgraph "Controller 层"
        WC["WifiController"]
        WC --> |scan| WS["wpa_cli scan"]
        WC --> |connect| WP["wpa_cli wps_pin"]
        WC --> |status| WST["wpa_cli status"]
    end

    subgraph "Service 层"
        WSVC["WifiService"]
        WSVC --> |execCommand| EC["child_process.exec"]
        WSVC --> |parseScan| PS["解析扫描结果"]
        WSVC --> |parseStatus| PST["解析状态信息"]
    end

    subgraph "Util 层"
        UTIL["command utils"]
        UTIL --> |sanitize| SAN["参数安全检查"]
        UTIL --> |timeout| TO["命令超时控制"]
    end

    WC --> WSVC
    WSVC --> UTIL
```

## 6. 数据模型

本项目为无状态工具应用，不持久化数据。所有连接信息通过内存中的会话对象管理。

```typescript
// 运行时连接状态
interface ConnectionState {
  connected: boolean;
  ssid: string | null;
  bssid: string | null;
  ipAddress: string | null;
  gateway: string | null;
  signal: number | null;
  connecting: boolean;
  lastScan: number | null;
}
```