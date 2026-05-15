import type { Config } from 'jest'
import nextJest from 'next/jest.js'

const createJestConfig = nextJest({ dir: './' })

const config: Config = {
  coverageProvider: 'v8',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testMatch: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.test.tsx'],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    'app/api/**/*.ts',
    '!src/**/*.d.ts',
    '!src/server/db/index.ts',       // DB 연결 초기화 — 단위 테스트 불가
    '!src/server/db/schema.ts',      // Drizzle 스키마 정의 — 런타임 로직 없음
    '!src/server/db/seed.ts',        // 시드 스크립트
    '!src/shared/types/**/*.ts',     // 타입 정의만 포함 — 런타임 로직 없음
    '!src/shared/constants.ts',      // 상수만 포함 — 런타임 로직 없음
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
}

export default createJestConfig(config)
