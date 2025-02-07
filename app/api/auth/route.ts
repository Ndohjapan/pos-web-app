import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { authService } from '@/lib/service/auth.service'
import { loginSchema } from '@/lib/validations/schemas'

const JWT_SECRET = process.env.JWT_SECRET || ''

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const result = await loginSchema.safeParseAsync(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'Validation failed',
          errors: result.error.errors
        },
        { status: 400 }
      );
    }

    const { phone, password } = body

    const user = await authService.validateCredentials(phone, password)


    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid Credentials'
        },
        { status: 401 }
      )
    }


    // Generate JWT token valid for 24 hours
    const token = jwt.sign(
      {
        userId: user?.id,
        phone: user?.phone,
        role: user?.role
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    )

    return NextResponse.json(
      {
        success: true,
        user: {
          id: user?.id,
          phone: user?.phone,
          role: user?.role
        },
        token
      },
      { status: 200 }
    )
  } catch (error: unknown) {
    console.error(error);
    return NextResponse.json(
      {
        success: false,
        message: 'Invalid Credentials'
      },
      { status: 401 }
    )
  }
}
