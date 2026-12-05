import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr'
import { API_BASE_URL } from './apiClient'

export function buildHubConnection(): HubConnection {
  return new HubConnectionBuilder()
    .withUrl(`${API_BASE_URL}/hubs/classroom`)
    .withAutomaticReconnect([0, 2000, 5000, 10000, 20000])
    .configureLogging(LogLevel.Warning)
    .build()
}
