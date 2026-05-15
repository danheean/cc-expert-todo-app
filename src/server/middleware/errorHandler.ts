import { NextResponse } from 'next/server'

type AnyHandler = (...args: never[]) => Promise<Response>

export function withErrorHandler<T extends AnyHandler>(handler: T): T {
  return (async (...args: never[]) => {
    try {
      return await handler(...args)
    } catch (err) {
      console.error('[API Error]', err)
      return NextResponse.json(
        { error: { code: 'INTERNAL_ERROR', message: '서버 내부 오류가 발생했습니다' } },
        { status: 500 }
      )
    }
  }) as T
}
