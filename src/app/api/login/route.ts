/**
 * SKYNITY - User Login API
 * Handles user authentication with email/password
 */

import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'
import { z } from 'zod'

const prisma = new PrismaClient()

// Validation schema
const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
})

export async function POST(req: NextRequest) {
  try {
    // Parse request body
    const body = await req.json()

    // Validate input
    const validationResult = loginSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: ['Validation failed'],
          errors: validationResult.error.flatten().fieldErrors
        },
        { status: 400 }
      )
    }

    const { email, password } = validationResult.data

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        password: true,
        image: true,
        role: true,
        status: true,
        phone: true,
        bio: true,
        emailVerified: true
      }
    })

    // Check if user exists
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: ['Email or password is invalid']
        },
        {
          status: 401,
          statusText: 'Unauthorized Access'
        }
      )
    }

    // Check if user has a password (credentials account)
    if (!user.password) {
      return NextResponse.json(
        {
          success: false,
          message: ['Please sign in using your social account (Google, etc.)']
        },
        {
          status: 401,
          statusText: 'Unauthorized Access'
        }
      )
    }

    // Check if account is suspended
    if (user.status === 'SUSPENDED') {
      return NextResponse.json(
        {
          success: false,
          message: ['Your account has been suspended. Please contact support.']
        },
        {
          status: 403,
          statusText: 'Forbidden'
        }
      )
    }

    // Check if account is inactive
    if (user.status === 'INACTIVE') {
      return NextResponse.json(
        {
          success: false,
          message: ['Your account is inactive. Please contact support to activate it.']
        },
        {
          status: 403,
          statusText: 'Forbidden'
        }
      )
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          message: ['Email or password is invalid']
        },
        {
          status: 401,
          statusText: 'Unauthorized Access'
        }
      )
    }

    // Update last login time
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    })

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({
      success: true,
      ...userWithoutPassword
    })
  } catch (error: any) {
    console.error('Login error:', error)

    return NextResponse.json(
      {
        success: false,
        message: ['Internal server error'],
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
