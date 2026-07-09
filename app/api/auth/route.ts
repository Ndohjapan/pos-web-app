import { NextResponse } from 'next/server'
import { authService } from '@/lib/service/auth.service'
import { loginSchema } from '@/lib/validations/schemas'
import { getErrorMessage } from "@/lib/utils/errors";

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

    // Generate JWT token valid for 24 hours
    const token = authService.generateToken(user);

    return NextResponse.json(
      {
        success: true,
        data: {
          user: {
            id: user?.id,
            phone: user?.phone,
            role: user?.role
          },
          token
        },
      },
      { status: 200 }
    )
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: getErrorMessage(error)
      },
      { status: 401 }
    )
  }
}
