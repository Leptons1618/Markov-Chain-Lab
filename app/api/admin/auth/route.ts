import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/admin-auth'
import { createServiceClient } from '@/lib/supabase/service'

/**
 * Admin authentication API route
 * Validates user authentication via Supabase and checks admin status
 */

// Force this route to use Node.js runtime (not Edge) to access all env vars
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    console.log('[Admin Auth API] GET request received')
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      console.log('[Admin Auth API] Not authenticated:', authError?.message)
      return NextResponse.json(
        { 
          authenticated: false,
          isAdmin: false,
          error: 'Not authenticated'
        },
        { status: 401 }
      )
    }

    // Verify user still exists in auth system (check if user was deleted)
    const serviceClient = createServiceClient()
    const { data: userData, error: userError } = await serviceClient.auth.admin.getUserById(user.id)
    
    if (userError || !userData) {
      // User was deleted
      return NextResponse.json(
        { 
          authenticated: false,
          isAdmin: false,
          error: 'User account not found'
        },
        { status: 404 }
      )
    }

    const adminStatus = await isAdmin(user.id)
    console.log('[Admin Auth API] Admin status result:', adminStatus)

    return NextResponse.json({
      authenticated: true,
      isAdmin: adminStatus,
      user: {
        id: user.id,
        email: user.email,
      }
    })
  } catch (error) {
    console.error('[Admin Auth API] Error:', error)
    return NextResponse.json(
      { 
        authenticated: false,
        isAdmin: false,
        error: 'Authentication check failed'
      },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { 
          authenticated: false,
          isAdmin: false,
          error: 'Please sign in first'
        },
        { status: 401 }
      )
    }

    const adminStatus = await isAdmin(user.id)

    if (!adminStatus) {
      return NextResponse.json(
        { 
          authenticated: true,
          isAdmin: false,
          error: 'Access denied. Admin privileges required.'
        },
        { status: 403 }
      )
    }

    return NextResponse.json({ 
      authenticated: true,
      isAdmin: true,
      message: 'Admin access granted',
      user: {
        id: user.id,
        email: user.email,
      }
    })
  } catch (error) {
    console.error('Admin authentication error:', error)
    return NextResponse.json(
      { 
        authenticated: false,
        isAdmin: false,
        error: 'Authentication failed'
      },
      { status: 500 }
    )
  }
}
