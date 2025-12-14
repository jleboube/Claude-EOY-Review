import { NextRequest, NextResponse } from 'next/server'
import { TwitterApi } from 'twitter-api-v2'
import { getSession } from '@/lib/session'
import type { XCredentials } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { credentials, message, useOAuth } = body as {
      credentials?: XCredentials
      message: string
      useOAuth?: boolean
    }

    if (!message) {
      return NextResponse.json(
        { success: false, error: 'Message is required' },
        { status: 400 }
      )
    }

    // Validate message length
    if (message.length > 280) {
      return NextResponse.json(
        { success: false, error: 'Message exceeds 280 characters' },
        { status: 400 }
      )
    }

    let client: TwitterApi
    let username: string

    if (useOAuth) {
      // Use OAuth 2.0 tokens from session
      const session = await getSession()

      if (!session.xAccessToken) {
        return NextResponse.json(
          { success: false, error: 'Not connected to X. Please connect your account first.' },
          { status: 401 }
        )
      }

      // Check if token is expired
      if (session.xTokenExpiresAt && session.xTokenExpiresAt < Date.now()) {
        // Try to refresh the token
        if (session.xRefreshToken) {
          const refreshed = await refreshToken(session.xRefreshToken)
          if (refreshed) {
            session.xAccessToken = refreshed.accessToken
            session.xRefreshToken = refreshed.refreshToken
            session.xTokenExpiresAt = refreshed.expiresAt
            await session.save()
          } else {
            return NextResponse.json(
              { success: false, error: 'X session expired. Please reconnect.' },
              { status: 401 }
            )
          }
        } else {
          return NextResponse.json(
            { success: false, error: 'X session expired. Please reconnect.' },
            { status: 401 }
          )
        }
      }

      // Create OAuth 2.0 client
      client = new TwitterApi(session.xAccessToken)
      username = session.xUsername || ''

      // If we don't have username, fetch it
      if (!username) {
        try {
          const me = await client.v2.me()
          username = me.data.username
          session.xUsername = username
          await session.save()
        } catch {
          // Continue without username
        }
      }
    } else {
      // Use OAuth 1.0a credentials (manual entry)
      if (!credentials) {
        return NextResponse.json(
          { success: false, error: 'X credentials are required' },
          { status: 400 }
        )
      }

      const { apiKey, apiSecret, accessToken, accessTokenSecret } = credentials

      if (!apiKey || !apiSecret || !accessToken || !accessTokenSecret) {
        return NextResponse.json(
          { success: false, error: 'All X credentials are required' },
          { status: 400 }
        )
      }

      // Create OAuth 1.0a client
      client = new TwitterApi({
        appKey: apiKey,
        appSecret: apiSecret,
        accessToken: accessToken,
        accessSecret: accessTokenSecret,
      })

      // Get username
      try {
        const me = await client.v2.me()
        username = me.data.username
      } catch {
        username = 'user'
      }
    }

    // Post the tweet
    const tweet = await client.v2.tweet(message)

    if (!tweet.data) {
      return NextResponse.json(
        { success: false, error: 'Failed to post tweet' },
        { status: 500 }
      )
    }

    const postUrl = `https://x.com/${username}/status/${tweet.data.id}`

    return NextResponse.json({
      success: true,
      data: {
        postId: tweet.data.id,
        postUrl,
      },
    })
  } catch (error) {
    console.error('Error posting to X:', error)

    if (error instanceof Error) {
      const errorMessage = error.message.toLowerCase()

      if (errorMessage.includes('401') || errorMessage.includes('unauthorized')) {
        return NextResponse.json(
          { success: false, error: 'X authentication failed. Please reconnect your account.' },
          { status: 401 }
        )
      }

      if (errorMessage.includes('403') || errorMessage.includes('forbidden')) {
        return NextResponse.json(
          { success: false, error: 'Access denied. Make sure your X app has Read and Write permissions.' },
          { status: 403 }
        )
      }

      if (errorMessage.includes('429') || errorMessage.includes('rate limit')) {
        return NextResponse.json(
          { success: false, error: 'Rate limit exceeded. Please try again later.' },
          { status: 429 }
        )
      }

      if (errorMessage.includes('duplicate')) {
        return NextResponse.json(
          { success: false, error: 'Duplicate tweet. You cannot post the same content twice.' },
          { status: 400 }
        )
      }

      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Failed to post to X. Please try again.' },
      { status: 500 }
    )
  }
}

async function refreshToken(refreshToken: string): Promise<{
  accessToken: string
  refreshToken: string
  expiresAt: number
} | null> {
  try {
    const clientId = process.env.X_CLIENT_ID
    const clientSecret = process.env.X_CLIENT_SECRET

    if (!clientId || !clientSecret) return null

    const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64')

    const response = await fetch('https://api.twitter.com/2/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${basicAuth}`,
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
      }),
    })

    if (!response.ok) return null

    const data = await response.json()

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || refreshToken,
      expiresAt: Date.now() + data.expires_in * 1000,
    }
  } catch {
    return null
  }
}
