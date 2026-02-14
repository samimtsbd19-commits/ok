/**
 * SKYNITY - Mikrotik RouterOS API Integration
 * Handles communication with Mikrotik routers
 */

import { RouterOSAPI } from 'node-routeros'

export interface MikrotikConnection {
  host: string
  user: string
  password: string
  port?: number
  timeout?: number
}

export interface HotspotUser {
  '.id': string
  name: string
  password: string
  profile?: string
  'mac-address'?: string
  disabled?: string
  comment?: string
  uptime?: string
  'bytes-in'?: string
  'bytes-out'?: string
}

export interface HotspotActiveUser {
  '.id': string
  user: string
  address: string
  'mac-address': string
  'login-by': string
  uptime: string
  'bytes-in': string
  'bytes-out': string
  'packets-in': string
  'packets-out': string
}

export interface UserProfile {
  '.id': string
  name: string
  'shared-users'?: string
  'rate-limit'?: string
  'session-timeout'?: string
  'idle-timeout'?: string
  'keepalive-timeout'?: string
  'status-autorefresh'?: string
  'transparent-proxy'?: string
}

export class MikrotikAPI {
  private connection: MikrotikConnection
  private api: RouterOSAPI | null = null

  constructor(connection: MikrotikConnection) {
    this.connection = {
      ...connection,
      port: connection.port || 8728,
      timeout: connection.timeout || 10000
    }
  }

  /**
   * Connect to Mikrotik router
   */
  async connect(): Promise<void> {
    try {
      this.api = new RouterOSAPI({
        host: this.connection.host,
        user: this.connection.user,
        password: this.connection.password,
        port: this.connection.port,
        timeout: this.connection.timeout
      })

      await this.api.connect()
    } catch (error) {
      console.error('Mikrotik connection error:', error)
      throw new Error(`Failed to connect to Mikrotik: ${error}`)
    }
  }

  /**
   * Disconnect from Mikrotik router
   */
  async disconnect(): Promise<void> {
    if (this.api) {
      try {
        await this.api.close()
        this.api = null
      } catch (error) {
        console.error('Mikrotik disconnect error:', error)
      }
    }
  }

  /**
   * Ensure connection is established
   */
  private ensureConnected(): void {
    if (!this.api) {
      throw new Error('Not connected to Mikrotik. Call connect() first.')
    }
  }

  // =====================================
  // Hotspot Users
  // =====================================

  /**
   * Get all hotspot users
   */
  async getHotspotUsers(): Promise<HotspotUser[]> {
    this.ensureConnected()

    try {
      const response = await this.api!.write('/ip/hotspot/user/print')

      return response as HotspotUser[]
    } catch (error) {
      console.error('Get hotspot users error:', error)
      throw error
    }
  }

  /**
   * Add hotspot user
   */
  async addHotspotUser(user: {
    name: string
    password: string
    profile?: string
    macAddress?: string
    comment?: string
  }): Promise<string> {
    this.ensureConnected()

    try {
      const params: any = {
        name: user.name,
        password: user.password
      }

      if (user.profile) params.profile = user.profile
      if (user.macAddress) params['mac-address'] = user.macAddress
      if (user.comment) params.comment = user.comment

      const response = await this.api!.write('/ip/hotspot/user/add', params)

      return response[0]?.ret || 'success'
    } catch (error) {
      console.error('Add hotspot user error:', error)
      throw error
    }
  }

  /**
   * Remove hotspot user
   */
  async removeHotspotUser(userId: string): Promise<void> {
    this.ensureConnected()

    try {
      await this.api!.write('/ip/hotspot/user/remove', { '.id': userId })
    } catch (error) {
      console.error('Remove hotspot user error:', error)
      throw error
    }
  }

  /**
   * Update hotspot user
   */
  async updateHotspotUser(
    userId: string,
    updates: Partial<{
      password: string
      profile: string
      macAddress: string
      comment: string
      disabled: boolean
    }>
  ): Promise<void> {
    this.ensureConnected()

    try {
      const params: any = { '.id': userId }

      if (updates.password) params.password = updates.password
      if (updates.profile) params.profile = updates.profile
      if (updates.macAddress) params['mac-address'] = updates.macAddress
      if (updates.comment) params.comment = updates.comment
      if (updates.disabled !== undefined) params.disabled = updates.disabled ? 'yes' : 'no'

      await this.api!.write('/ip/hotspot/user/set', params)
    } catch (error) {
      console.error('Update hotspot user error:', error)
      throw error
    }
  }

  // =====================================
  // Active Sessions
  // =====================================

  /**
   * Get active hotspot users
   */
  async getActiveUsers(): Promise<HotspotActiveUser[]> {
    this.ensureConnected()

    try {
      const response = await this.api!.write('/ip/hotspot/active/print')

      return response as HotspotActiveUser[]
    } catch (error) {
      console.error('Get active users error:', error)
      throw error
    }
  }

  /**
   * Remove active user session
   */
  async removeActiveUser(sessionId: string): Promise<void> {
    this.ensureConnected()

    try {
      await this.api!.write('/ip/hotspot/active/remove', { '.id': sessionId })
    } catch (error) {
      console.error('Remove active user error:', error)
      throw error
    }
  }

  // =====================================
  // User Profiles
  // =====================================

  /**
   * Get all user profiles
   */
  async getUserProfiles(): Promise<UserProfile[]> {
    this.ensureConnected()

    try {
      const response = await this.api!.write('/ip/hotspot/user/profile/print')

      return response as UserProfile[]
    } catch (error) {
      console.error('Get user profiles error:', error)
      throw error
    }
  }

  /**
   * Add user profile
   */
  async addUserProfile(profile: {
    name: string
    sharedUsers?: number
    rateLimit?: string
    sessionTimeout?: string
    idleTimeout?: string
  }): Promise<string> {
    this.ensureConnected()

    try {
      const params: any = { name: profile.name }

      if (profile.sharedUsers) params['shared-users'] = profile.sharedUsers.toString()
      if (profile.rateLimit) params['rate-limit'] = profile.rateLimit
      if (profile.sessionTimeout) params['session-timeout'] = profile.sessionTimeout
      if (profile.idleTimeout) params['idle-timeout'] = profile.idleTimeout

      const response = await this.api!.write('/ip/hotspot/user/profile/add', params)

      return response[0]?.ret || 'success'
    } catch (error) {
      console.error('Add user profile error:', error)
      throw error
    }
  }

  /**
   * Remove user profile
   */
  async removeUserProfile(profileId: string): Promise<void> {
    this.ensureConnected()

    try {
      await this.api!.write('/ip/hotspot/user/profile/remove', { '.id': profileId })
    } catch (error) {
      console.error('Remove user profile error:', error)
      throw error
    }
  }

  // =====================================
  // System Info
  // =====================================

  /**
   * Get system resource info
   */
  async getSystemResources(): Promise<any> {
    this.ensureConnected()

    try {
      const response = await this.api!.write('/system/resource/print')

      return response[0] || {}
    } catch (error) {
      console.error('Get system resources error:', error)
      throw error
    }
  }

  /**
   * Get system identity
   */
  async getSystemIdentity(): Promise<string> {
    this.ensureConnected()

    try {
      const response = await this.api!.write('/system/identity/print')

      return response[0]?.name || 'Unknown'
    } catch (error) {
      console.error('Get system identity error:', error)
      throw error
    }
  }

  /**
   * Test connection
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.connect()
      await this.getSystemIdentity()
      await this.disconnect()

      return true
    } catch (error) {
      return false
    }
  }
}

/**
 * Create Mikrotik API instance
 */
export function createMikrotikAPI(connection: MikrotikConnection): MikrotikAPI {
  return new MikrotikAPI(connection)
}

/**
 * Format bytes to human readable
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'

  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * Format uptime to human readable
 */
export function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  const parts = []

  if (days > 0) parts.push(`${days}d`)
  if (hours > 0) parts.push(`${hours}h`)
  if (minutes > 0) parts.push(`${minutes}m`)
  if (secs > 0 || parts.length === 0) parts.push(`${secs}s`)

  return parts.join(' ')
}
