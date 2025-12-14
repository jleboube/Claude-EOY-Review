export interface UsageData {
  totalInputTokens: number
  totalOutputTokens: number
  totalTokens: number
  totalCost: number
  modelBreakdown: ModelUsage[]
  monthlyBreakdown: MonthlyUsage[]
}

export interface ModelUsage {
  model: string
  inputTokens: number
  outputTokens: number
  totalTokens: number
  cost: number
}

export interface MonthlyUsage {
  month: string
  inputTokens: number
  outputTokens: number
  totalTokens: number
  cost: number
}

export interface XCredentials {
  apiKey: string
  apiSecret: string
  accessToken: string
  accessTokenSecret: string
}

export interface ClaudeCredentials {
  adminApiKey: string
}

export interface PostPreview {
  message: string
  imageUrl?: string
  usage: UsageData
}

export interface AppState {
  step: 'credentials' | 'loading' | 'preview' | 'posting' | 'success' | 'error'
  claudeCredentials: ClaudeCredentials | null
  xCredentials: XCredentials | null
  usageData: UsageData | null
  postPreview: PostPreview | null
  error: string | null
  postUrl: string | null
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}
