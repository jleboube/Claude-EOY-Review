'use client'

import { useState, useEffect } from 'react'
import { Eye, EyeOff, Key, Shield, AlertTriangle, ChevronDown, ChevronUp, CheckCircle, Loader2, FolderOpen, Monitor } from 'lucide-react'
import type { ClaudeCredentials, XCredentials, UsageData } from '@/types'
import { isFileSystemAccessSupported, selectClaudeDirectory, parseClaudeLocalData } from '@/lib/claude-local-parser'

type DataSource = 'api' | 'local'

interface CredentialsFormProps {
  onSubmit: (claude: ClaudeCredentials, x: XCredentials | null, useOAuth: boolean) => void
  onLocalDataLoaded: (usageData: UsageData) => void
  xConnected?: boolean
  xUsername?: string | null
}

export function CredentialsForm({ onSubmit, onLocalDataLoaded, xConnected = false, xUsername = null }: CredentialsFormProps) {
  const [dataSource, setDataSource] = useState<DataSource>('api')
  const [localFileSupported, setLocalFileSupported] = useState(false)
  const [isLoadingLocal, setIsLoadingLocal] = useState(false)
  const [localProgress, setLocalProgress] = useState<string>('')
  const [localError, setLocalError] = useState<string | null>(null)
  const [claudeKey, setClaudeKey] = useState('')
  const [xApiKey, setXApiKey] = useState('')
  const [xApiSecret, setXApiSecret] = useState('')
  const [xAccessToken, setXAccessToken] = useState('')
  const [xAccessTokenSecret, setXAccessTokenSecret] = useState('')
  const [showKeys, setShowKeys] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [useManualX, setUseManualX] = useState(false)
  const [isConnectingX, setIsConnectingX] = useState(false)

  // Check if File System Access API is supported
  useEffect(() => {
    setLocalFileSupported(isFileSystemAccessSupported())
  }, [])

  const handleLoadLocalData = async () => {
    setIsLoadingLocal(true)
    setLocalError(null)
    setLocalProgress('Requesting folder access...')

    try {
      const dirHandle = await selectClaudeDirectory()
      const usageData = await parseClaudeLocalData(dirHandle, setLocalProgress)
      onLocalDataLoaded(usageData)
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : 'Failed to load local data')
    } finally {
      setIsLoadingLocal(false)
      setLocalProgress('')
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const claudeCredentials: ClaudeCredentials = {
      adminApiKey: claudeKey,
    }

    if (xConnected) {
      // Use OAuth
      onSubmit(claudeCredentials, null, true)
    } else if (useManualX) {
      // Use manual credentials
      const xCredentials: XCredentials = {
        apiKey: xApiKey,
        apiSecret: xApiSecret,
        accessToken: xAccessToken,
        accessTokenSecret: xAccessTokenSecret,
      }
      onSubmit(claudeCredentials, xCredentials, false)
    }
  }

  const handleConnectX = () => {
    setIsConnectingX(true)
    window.location.href = '/api/auth/x'
  }

  const isValidWithOAuth = claudeKey && xConnected
  const isValidWithManual = claudeKey && useManualX && xApiKey && xApiSecret && xAccessToken && xAccessTokenSecret
  const isValid = isValidWithOAuth || isValidWithManual

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center py-8">
        <h2 className="text-4xl font-bold mb-4">
          <span className="gradient-text">Your 2025 Claude Journey</span>
        </h2>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Discover how many tokens you used with Claude this year and share your AI adventure with the world!
        </p>
      </div>

      {/* Security Notice */}
      <div className="glass rounded-xl p-4 flex items-start gap-3 max-w-2xl mx-auto">
        <Shield className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-gray-600">
          <strong className="text-gray-800">Your data is safe.</strong> We never store your API keys or upload your local files.
          Everything stays in your browser.
        </div>
      </div>

      {/* Data Source Toggle */}
      {localFileSupported && (
        <div className="max-w-2xl mx-auto">
          <div className="glass rounded-2xl p-2 flex gap-2">
            <button
              type="button"
              onClick={() => setDataSource('local')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium transition-all ${
                dataSource === 'local'
                  ? 'bg-gradient-to-br from-claude-orange to-yellow-500 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-white/50'
              }`}
            >
              <FolderOpen className="w-5 h-5" />
              Load Local Data
            </button>
            <button
              type="button"
              onClick={() => setDataSource('api')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium transition-all ${
                dataSource === 'api'
                  ? 'bg-gradient-to-br from-claude-orange to-yellow-500 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-white/50'
              }`}
            >
              <Key className="w-5 h-5" />
              Use Admin API Key
            </button>
          </div>
        </div>
      )}

      {/* Local Data Option */}
      {dataSource === 'local' && localFileSupported && (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-claude-orange to-yellow-500 flex items-center justify-center">
                <FolderOpen className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Load from Local Claude Data</h3>
                <p className="text-sm text-gray-500">Read your token usage directly from your computer</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-blue-50 rounded-lg p-4 text-sm text-blue-800">
                <p className="font-medium mb-2">How it works:</p>
                <ol className="list-decimal list-inside space-y-1 text-blue-700">
                  <li>Click the button below to open a folder picker</li>
                  <li>Navigate to your <code className="bg-blue-100 px-1 rounded">~/.claude</code> folder</li>
                  <li>Grant read access when prompted</li>
                  <li>We'll parse your conversation files locally (nothing is uploaded)</li>
                </ol>
              </div>

              {localError && (
                <div className="bg-red-50 rounded-lg p-4 text-sm text-red-800">
                  {localError}
                </div>
              )}

              {isLoadingLocal && localProgress && (
                <div className="bg-amber-50 rounded-lg p-4 text-sm text-amber-800 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {localProgress}
                </div>
              )}

              <button
                type="button"
                onClick={handleLoadLocalData}
                disabled={isLoadingLocal}
                className="w-full flex items-center justify-center gap-3 btn-claude px-6 py-4 rounded-xl font-semibold text-lg disabled:opacity-50"
              >
                {isLoadingLocal ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <FolderOpen className="w-5 h-5" />
                )}
                {isLoadingLocal ? 'Loading...' : 'Select Claude Data Folder'}
              </button>

              <p className="text-center text-xs text-gray-500">
                Works with Chrome and Edge browsers. Your files never leave your computer.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Form - Only show for API mode */}
      {dataSource === 'api' && (
      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-6">
        {/* Claude API Key */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-claude-orange to-yellow-500 flex items-center justify-center">
              <Key className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Claude Admin API Key</h3>
              <p className="text-sm text-gray-500">Required for usage data access</p>
            </div>
          </div>

          <div className="relative">
            <input
              type={showKeys ? 'text' : 'password'}
              value={claudeKey}
              onChange={(e) => setClaudeKey(e.target.value)}
              placeholder="sk-ant-admin-..."
              className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-white/50 pr-12"
            />
            <button
              type="button"
              onClick={() => setShowKeys(!showKeys)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showKeys ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* X Connection */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-full bg-x-black flex items-center justify-center">
              <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Connect to X (Twitter)</h3>
              <p className="text-sm text-gray-500">Required for posting your stats</p>
            </div>
          </div>

          {xConnected ? (
            <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-medium text-green-800">Connected to X</p>
                {xUsername && <p className="text-sm text-green-600">@{xUsername}</p>}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* OAuth Button */}
              <button
                type="button"
                onClick={handleConnectX}
                disabled={isConnectingX}
                className="w-full flex items-center justify-center gap-3 btn-x px-6 py-4 rounded-xl font-semibold text-lg"
              >
                {isConnectingX ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                )}
                Connect with X
              </button>

              <p className="text-center text-sm text-gray-500">— or —</p>

              {/* Toggle for manual credentials */}
              <button
                type="button"
                onClick={() => setUseManualX(!useManualX)}
                className="w-full text-sm text-gray-600 hover:text-gray-800 underline"
              >
                {useManualX ? 'Hide manual credentials' : 'Enter API credentials manually'}
              </button>

              {/* Manual Credentials */}
              {useManualX && (
                <div className="space-y-4 pt-4 border-t border-gray-200">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
                      <input
                        type={showKeys ? 'text' : 'password'}
                        value={xApiKey}
                        onChange={(e) => setXApiKey(e.target.value)}
                        placeholder="API Key"
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-white/50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">API Secret</label>
                      <input
                        type={showKeys ? 'text' : 'password'}
                        value={xApiSecret}
                        onChange={(e) => setXApiSecret(e.target.value)}
                        placeholder="API Secret"
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-white/50"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Access Token</label>
                      <input
                        type={showKeys ? 'text' : 'password'}
                        value={xAccessToken}
                        onChange={(e) => setXAccessToken(e.target.value)}
                        placeholder="Access Token"
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-white/50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Access Token Secret</label>
                      <input
                        type={showKeys ? 'text' : 'password'}
                        value={xAccessTokenSecret}
                        onChange={(e) => setXAccessTokenSecret(e.target.value)}
                        placeholder="Access Token Secret"
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-white/50"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Help Section */}
        <div className="glass rounded-xl">
          <button
            type="button"
            onClick={() => setShowHelp(!showHelp)}
            className="w-full p-4 flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <span className="font-medium text-gray-800">Where do I find these keys?</span>
            </div>
            {showHelp ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
          </button>

          {showHelp && (
            <div className="px-4 pb-4 space-y-4 text-sm text-gray-600">
              <div>
                <strong className="text-gray-800">Claude Admin API Key:</strong>
                <ol className="list-decimal list-inside mt-1 space-y-1">
                  <li>Go to <a href="https://console.anthropic.com" target="_blank" rel="noopener noreferrer" className="text-claude-orange hover:underline">console.anthropic.com</a></li>
                  <li>Navigate to Settings → API Keys</li>
                  <li>Create or copy your Admin API Key (starts with sk-ant-admin-)</li>
                </ol>
              </div>
              {useManualX && (
                <div>
                  <strong className="text-gray-800">X API Credentials (Manual):</strong>
                  <ol className="list-decimal list-inside mt-1 space-y-1">
                    <li>Go to <a href="https://developer.x.com" target="_blank" rel="noopener noreferrer" className="text-x-black hover:underline">developer.x.com</a></li>
                    <li>Create a new app or use existing one</li>
                    <li>Go to your app's "Keys and tokens" section</li>
                    <li>Generate API Key, API Secret, Access Token, and Access Token Secret</li>
                    <li>Make sure your app has Read and Write permissions</li>
                  </ol>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!isValid}
          className={`w-full py-4 rounded-full font-semibold text-lg transition-all ${
            isValid
              ? 'btn-claude cursor-pointer'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          Get My Token Usage 🚀
        </button>
      </form>
      )}
    </div>
  )
}
