'use client'

import { useState } from 'react'
import type { Ticket, BoardData } from '@/shared/types'
import { PriorityBadge, DueDateBadge } from '@/client/components/ui/Badge'
import Button from '@/client/components/ui/Button'
import Modal from '@/client/components/ui/Modal'
import ConfirmDialog from '@/client/components/ui/ConfirmDialog'
import { DndContext, closestCenter } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import TicketCard from '@/client/components/board/TicketCard'
import Column from '@/client/components/board/Column'
import Board from '@/client/components/board/Board'
import TicketForm from '@/client/components/ticket/TicketForm'
import TicketModal from '@/client/components/ticket/TicketModal'

/* ─────────────────────────────────────────────
   Mock data
───────────────────────────────────────────── */
const MOCK_TICKETS: Ticket[] = [
  {
    id: 1,
    title: 'HIGH 우선순위 — 기한 초과 티켓 (제목이 길면 말줄임 처리가 되는지 확인합니다)',
    description: '이 티켓은 기한이 초과된 HIGH 우선순위 티켓입니다.',
    status: 'TODO',
    priority: 'HIGH',
    position: 0,
    plannedStartDate: '2026-05-01',
    dueDate: '2026-05-01',
    startedAt: '2026-05-02T09:00:00Z',
    completedAt: null,
    createdAt: '2026-05-01T00:00:00Z',
    updatedAt: '2026-05-02T09:00:00Z',
    isOverdue: true,
  },
  {
    id: 2,
    title: 'MEDIUM 우선순위 — 진행 중 티켓',
    description: null,
    status: 'IN_PROGRESS',
    priority: 'MEDIUM',
    position: 1024,
    plannedStartDate: null,
    dueDate: '2026-06-30',
    startedAt: '2026-05-20T10:00:00Z',
    completedAt: null,
    createdAt: '2026-05-18T00:00:00Z',
    updatedAt: '2026-05-20T10:00:00Z',
    isOverdue: false,
  },
  {
    id: 3,
    title: 'LOW 우선순위 — 백로그',
    description: '설명이 있는 백로그 티켓.',
    status: 'BACKLOG',
    priority: 'LOW',
    position: 2048,
    plannedStartDate: null,
    dueDate: null,
    startedAt: null,
    completedAt: null,
    createdAt: '2026-05-10T00:00:00Z',
    updatedAt: '2026-05-10T00:00:00Z',
    isOverdue: false,
  },
  {
    id: 4,
    title: '완료된 티켓',
    description: null,
    status: 'DONE',
    priority: 'MEDIUM',
    position: 0,
    plannedStartDate: '2026-05-01',
    dueDate: '2026-05-22',
    startedAt: '2026-05-15T09:00:00Z',
    completedAt: '2026-05-22T17:00:00Z',
    createdAt: '2026-05-01T00:00:00Z',
    updatedAt: '2026-05-22T17:00:00Z',
    isOverdue: false,
  },
]

const MOCK_BOARD: BoardData = {
  BACKLOG: [MOCK_TICKETS[2]],
  TODO: [MOCK_TICKETS[0]],
  IN_PROGRESS: [MOCK_TICKETS[1]],
  DONE: [MOCK_TICKETS[3]],
}

/* ─────────────────────────────────────────────
   Internal helpers
───────────────────────────────────────────── */
interface PlaceholderProps {
  title: string
  file: string
}

function Placeholder({ title, file }: PlaceholderProps) {
  return (
    <div style={{
      border: '2px dashed #d1d5db',
      borderRadius: 8,
      background: '#f9fafb',
      padding: '24px 20px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 6,
      color: '#9ca3af',
      fontSize: 13,
    }}>
      <span style={{ fontSize: 22 }}>🔧</span>
      <strong style={{ color: '#6b7280' }}>{title}</strong>
      <code style={{ fontSize: 11, background: '#e5e7eb', padding: '2px 8px', borderRadius: 4 }}>
        {file}
      </code>
      <span>구현 전</span>
    </div>
  )
}

interface PreviewSectionProps {
  phaseId: string
  title: string
  file: string
  noVisual?: boolean
  children?: React.ReactNode
}

function PreviewSection({ phaseId, title, file, noVisual = false, children }: PreviewSectionProps) {
  return (
    <div id={phaseId} style={{
      background: '#fff',
      border: '1px solid #e5e7eb',
      borderRadius: 12,
      overflow: 'hidden',
    }}>
      {/* Section header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '12px 16px',
        borderBottom: '1px solid #f3f4f6',
        background: '#fafafa',
      }}>
        <span style={{
          background: '#dbeafe',
          color: '#1d4ed8',
          fontSize: 11,
          fontWeight: 700,
          padding: '2px 8px',
          borderRadius: 999,
          letterSpacing: '0.04em',
        }}>
          {phaseId}
        </span>
        <span style={{ fontWeight: 600, fontSize: 14, color: '#111827' }}>{title}</span>
        <code style={{ marginLeft: 'auto', fontSize: 11, color: '#9ca3af' }}>{file}</code>
        {noVisual && (
          <span style={{
            fontSize: 11,
            background: '#f3f4f6',
            color: '#6b7280',
            padding: '2px 8px',
            borderRadius: 999,
          }}>
            비주얼 없음
          </span>
        )}
      </div>
      {/* Section body */}
      <div style={{ padding: 16 }}>
        {noVisual ? (
          <div style={{
            background: '#f9fafb',
            borderRadius: 8,
            padding: '14px 16px',
            fontSize: 13,
            color: '#6b7280',
            lineHeight: 1.6,
          }}>
            이 항목은 UI가 없는 로직 레이어입니다. 테스트 통과 여부로 구현을 확인합니다.
          </div>
        ) : (
          children ?? <Placeholder title={title} file={file} />
        )}
      </div>
    </div>
  )
}

interface PhaseGroupProps {
  id: string
  phaseNum: string
  title: string
  children: React.ReactNode
}

function PhaseGroup({ id, phaseNum, title, children }: PhaseGroupProps) {
  return (
    <section id={id} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{
          background: '#111827',
          color: '#fff',
          fontSize: 12,
          fontWeight: 700,
          padding: '3px 10px',
          borderRadius: 6,
          letterSpacing: '0.04em',
        }}>
          Phase {phaseNum}
        </span>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#111827', margin: 0 }}>{title}</h2>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {children}
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────
   Phase 1 — 미리보기 컴포넌트
───────────────────────────────────────────── */
const subLabel: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 600,
  color: '#6b7280',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  display: 'block',
  marginBottom: 8,
}

function BadgePreview() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <span style={subLabel}>PriorityBadge</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <PriorityBadge priority="LOW" />
          <PriorityBadge priority="MEDIUM" />
          <PriorityBadge priority="HIGH" />
        </div>
      </div>
      <div>
        <span style={subLabel}>DueDateBadge</span>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <DueDateBadge dueDate="2026-12-31" />
          <DueDateBadge dueDate="2026-05-01" isOverdue />
          <span style={{ fontSize: 12, color: '#9ca3af' }}>null →</span>
          <DueDateBadge dueDate={null} />
          <span style={{ fontSize: 12, color: '#d1d5db' }}>(렌더 없음)</span>
        </div>
      </div>
    </div>
  )
}

function ButtonPreview() {
  const [loading, setLoading] = useState(false)

  function handleSimulate() {
    setLoading(true)
    setTimeout(() => setLoading(false), 2000)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <span style={subLabel}>Variant</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="ghost">Ghost</Button>
        </div>
      </div>
      <div>
        <span style={subLabel}>Size</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <Button variant="primary" size="sm">Small</Button>
          <Button variant="primary" size="md">Medium</Button>
          <Button variant="primary" size="lg">Large</Button>
        </div>
      </div>
      <div>
        <span style={subLabel}>isLoading</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <Button variant="primary" isLoading={loading} onClick={handleSimulate}>
            {loading ? '' : '클릭 → 2초 로딩'}
          </Button>
          <Button variant="danger" isLoading>항상 로딩</Button>
          <Button variant="secondary" isLoading>저장 중</Button>
        </div>
      </div>
    </div>
  )
}

function ModalPreview() {
  const [open, setOpen] = useState(false)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div>
        <Button variant="primary" onClick={() => setOpen(true)}>모달 열기</Button>
      </div>
      <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>
        ESC 키 또는 배경 클릭으로도 닫힙니다
      </p>
      <Modal isOpen={open} onClose={() => setOpen(false)}>
        <div className="modal__header">
          <span style={{ fontWeight: 700, fontSize: 16 }}>모달 타이틀</span>
          <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>✕</Button>
        </div>
        <div className="modal__body">
          <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.6, margin: 0 }}>
            모달 내용입니다. ESC 키 또는 배경 클릭으로 닫을 수 있습니다.
            내부 클릭은 닫히지 않습니다.
          </p>
        </div>
        <div className="modal__footer">
          <Button variant="secondary" onClick={() => setOpen(false)}>취소</Button>
          <Button variant="primary" onClick={() => setOpen(false)}>확인</Button>
        </div>
      </Modal>
    </div>
  )
}

function ConfirmDialogPreview() {
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState<'confirmed' | 'cancelled' | null>(null)

  function handleConfirm() {
    setResult('confirmed')
    setOpen(false)
  }

  function handleCancel() {
    setResult('cancelled')
    setOpen(false)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <Button variant="danger" onClick={() => { setResult(null); setOpen(true) }}>
          삭제 확인 열기
        </Button>
        {result && (
          <span style={{
            fontSize: 12,
            padding: '4px 10px',
            borderRadius: 999,
            fontWeight: 600,
            background: result === 'confirmed' ? '#fee2e2' : '#f3f4f6',
            color: result === 'confirmed' ? '#b91c1c' : '#6b7280',
          }}>
            {result === 'confirmed' ? '✓ 확인됨' : '✕ 취소됨'}
          </span>
        )}
      </div>
      <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>
        확인/취소 결과가 버튼 옆에 표시됩니다
      </p>
      <ConfirmDialog
        isOpen={open}
        message="이 티켓을 정말 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다."
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    </div>
  )
}

/* ─────────────────────────────────────────────
   Phase 3 — 목 데이터
───────────────────────────────────────────── */
const mkTicket = (
  id: number,
  status: Ticket['status'],
  priority: Ticket['priority'],
  overrides: Partial<Ticket> = {},
): Ticket => ({
  id,
  title: `${id}번 티켓 — ${priority} 우선순위`,
  description: null,
  status,
  priority,
  position: id * 1024,
  plannedStartDate: null,
  dueDate: null,
  startedAt: null,
  completedAt: null,
  createdAt: '2026-05-01T00:00:00Z',
  updatedAt: '2026-05-01T00:00:00Z',
  isOverdue: false,
  ...overrides,
})

const PHASE3_BOARD: BoardData = {
  BACKLOG: [
    mkTicket(101, 'BACKLOG', 'MEDIUM'),
    mkTicket(102, 'BACKLOG', 'HIGH', { title: '102번 — HIGH 우선순위 백로그' }),
  ],
  TODO: [
    mkTicket(103, 'TODO', 'LOW'),
    mkTicket(104, 'TODO', 'HIGH', {
      title: '104번 — 기한 초과 TODO 티켓',
      isOverdue: true,
      dueDate: '2026-05-01',
    }),
    mkTicket(105, 'TODO', 'MEDIUM', { dueDate: '2026-12-31' }),
  ],
  IN_PROGRESS: [
    mkTicket(106, 'IN_PROGRESS', 'MEDIUM', { startedAt: '2026-05-20T10:00:00Z' }),
  ],
  DONE: [
    mkTicket(107, 'DONE', 'LOW', {
      title: '107번 — 완료된 티켓',
      completedAt: '2026-05-22T17:00:00Z',
    }),
  ],
}

/* ─────────────────────────────────────────────
   Phase 3 — 미리보기 컴포넌트
───────────────────────────────────────────── */

/** useSortable / useDroppable 모두 DndContext 필요 — 최소 래퍼 */
function DndPreviewWrapper({ itemIds, children }: { itemIds: number[]; children: React.ReactNode }) {
  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={() => {}}>
      <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  )
}

function TicketCardPreview() {
  const samples = [
    ...PHASE3_BOARD.BACKLOG,
    PHASE3_BOARD.TODO[1], // isOverdue=true
    PHASE3_BOARD.TODO[2], // dueDate 있음
    PHASE3_BOARD.DONE[0], // DONE (취소선)
  ]
  return (
    <DndPreviewWrapper itemIds={samples.map(t => t.id)}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {samples.map(ticket => (
          <div key={ticket.id} style={{ width: 220 }}>
            <TicketCard ticket={ticket} onClick={() => {}} />
          </div>
        ))}
      </div>
    </DndPreviewWrapper>
  )
}

function ColumnPreview() {
  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={() => {}}>
      <div style={{ display: 'flex', gap: 10, height: 420, overflow: 'hidden' }}>
        {(['TODO', 'IN_PROGRESS', 'DONE'] as const).map(status => (
          <div key={status} style={{ flex: 1, minWidth: 200, overflow: 'hidden' }}>
            <Column
              status={status}
              tickets={PHASE3_BOARD[status]}
              onTicketClick={() => {}}
            />
          </div>
        ))}
      </div>
    </DndContext>
  )
}

/* ─────────────────────────────────────────────
   Phase 4 — 미리보기 컴포넌트
───────────────────────────────────────────── */

function TicketFormPreview() {
  const [open, setOpen] = useState(false)
  const [lastData, setLastData] = useState<string | null>(null)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <Button variant="primary" onClick={() => { setLastData(null); setOpen(true) }}>
          + 티켓 생성
        </Button>
        {lastData && (
          <span style={{
            fontSize: 12, padding: '4px 10px', borderRadius: 999, fontWeight: 600,
            background: '#d1fae5', color: '#065f46',
          }}>
            ✓ 제출됨
          </span>
        )}
      </div>
      <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>
        Zod 검증 · 에러 인라인 표시 · ESC / 배경 클릭으로 닫기
      </p>
      {lastData && (
        <pre style={{
          background: '#1f2937', borderRadius: 8, padding: '10px 14px',
          fontSize: 11, color: '#d1fae5', fontFamily: 'ui-monospace, monospace',
          margin: 0, overflowX: 'auto',
        }}>
          {lastData}
        </pre>
      )}
      <Modal isOpen={open} onClose={() => setOpen(false)}>
        <div className="modal__header">
          <span style={{ fontWeight: 700, fontSize: 16 }}>새 티켓 생성</span>
          <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>✕</Button>
        </div>
        <div className="modal__body">
          <TicketForm
            mode="create"
            onSubmit={(data) => {
              setLastData(JSON.stringify(data, null, 2))
              setOpen(false)
            }}
            onCancel={() => setOpen(false)}
          />
        </div>
      </Modal>
    </div>
  )
}

function TicketModalPreview() {
  const [selected, setSelected] = useState<Ticket | null>(null)
  const [lastAction, setLastAction] = useState<string | null>(null)

  const allTickets = Object.values(PHASE3_BOARD).flat()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>
        카드를 클릭하면 TicketModal이 열립니다. 편집/삭제 동작을 확인하세요.
      </p>
      {lastAction && (
        <span style={{
          display: 'inline-block', fontSize: 12, padding: '4px 10px',
          borderRadius: 999, fontWeight: 600, background: '#eff6ff', color: '#1d4ed8',
        }}>
          {lastAction}
        </span>
      )}
      <DndPreviewWrapper itemIds={allTickets.map(t => t.id)}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {allTickets.map(ticket => (
            <div key={ticket.id} style={{ width: 220 }}>
              <TicketCard ticket={ticket} onClick={() => setSelected(ticket)} />
            </div>
          ))}
        </div>
      </DndPreviewWrapper>
      {selected && (
        <TicketModal
          ticket={selected}
          isOpen
          onClose={() => setSelected(null)}
          onUpdate={(id, data) => {
            setLastAction(`onUpdate(${id}, { title: "${data.title ?? '(unchanged)'}" })`)
            setSelected(null)
          }}
          onDelete={(id) => {
            setLastAction(`onDelete(${id})`)
            setSelected(null)
          }}
        />
      )}
    </div>
  )
}

/* ─────────────────────────────────────────────
   Phase 5 (Board) — 카드 클릭 → TicketModal
───────────────────────────────────────────── */

function BoardPreview() {
  const [selected, setSelected] = useState<Ticket | null>(null)

  return (
    <>
      <div style={{
        height: 560,
        overflow: 'hidden',
        borderRadius: 12,
        border: '1px solid var(--color-border)',
        background: 'linear-gradient(150deg, oklch(0.91 0.03 240), oklch(0.84 0.06 245))',
      }}>
        <Board
          board={PHASE3_BOARD}
          onTicketClick={setSelected}
          onDragEnd={() => {}}
          activeTicket={null}
        />
      </div>
      {selected && (
        <TicketModal
          ticket={selected}
          isOpen
          onClose={() => setSelected(null)}
          onUpdate={() => setSelected(null)}
          onDelete={() => setSelected(null)}
        />
      )}
    </>
  )
}

/* ─────────────────────────────────────────────
   Page
───────────────────────────────────────────── */
const NAV_PHASES = [
  { id: 'phase-1', label: 'Phase 1 · UI Primitives' },
  { id: 'phase-2', label: 'Phase 2 · 데이터 레이어' },
  { id: 'phase-3', label: 'Phase 3 · 보드 핵심' },
  { id: 'phase-4', label: 'Phase 4 · 기능 컴포넌트' },
  { id: 'phase-5', label: 'Phase 5 · 컨테이너' },
]

export default function PreviewPage() {
  return (
    <div style={{
      minHeight: '100dvh',
      background: '#f3f4f6',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    }}>
      {/* ── Top bar ── */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'rgba(255,255,255,0.92)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid #e5e7eb',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        gap: 24,
        height: 52,
      }}>
        <span style={{ fontWeight: 800, fontSize: 15, color: '#2563eb', letterSpacing: '-0.02em' }}>
          Tika Preview
        </span>
        <nav style={{ display: 'flex', gap: 4, overflowX: 'auto' }}>
          {NAV_PHASES.map(p => (
            <a
              key={p.id}
              href={`#${p.id}`}
              style={{
                fontSize: 12,
                fontWeight: 500,
                color: '#4b5563',
                textDecoration: 'none',
                padding: '4px 10px',
                borderRadius: 6,
                whiteSpace: 'nowrap',
              }}
            >
              {p.label}
            </a>
          ))}
        </nav>
        <span style={{ marginLeft: 'auto', fontSize: 11, color: '#9ca3af' }}>
          localhost:3000/preview
        </span>
      </header>

      {/* ── Main content ── */}
      <main style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px 80px', display: 'flex', flexDirection: 'column', gap: 40 }}>

        {/* Page title */}
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: '#111827', margin: '0 0 6px' }}>
            Component Gallery
          </h1>
          <p style={{ fontSize: 14, color: '#6b7280', margin: 0 }}>
            각 Phase 완료 후 이 페이지에 컴포넌트를 추가하며 시각적으로 검증합니다.
            DB 연결 없이 목 데이터로 동작합니다.
          </p>
        </div>

        {/* ── Phase 1: UI Primitives ── */}
        <PhaseGroup id="phase-1" phaseNum="1" title="UI Primitives">
          <PreviewSection
            phaseId="1-A"
            title="Badge"
            file="src/client/components/ui/Badge.tsx"
          >
            <BadgePreview />
          </PreviewSection>
          <PreviewSection
            phaseId="1-B"
            title="Button"
            file="src/client/components/ui/Button.tsx"
          >
            <ButtonPreview />
          </PreviewSection>
          <PreviewSection
            phaseId="1-C"
            title="Modal"
            file="src/client/components/ui/Modal.tsx"
          >
            <ModalPreview />
          </PreviewSection>
          <PreviewSection
            phaseId="1-D"
            title="ConfirmDialog"
            file="src/client/components/ui/ConfirmDialog.tsx"
          >
            <ConfirmDialogPreview />
          </PreviewSection>
        </PhaseGroup>

        {/* ── Phase 2: 데이터 레이어 ── */}
        <PhaseGroup id="phase-2" phaseNum="2" title="데이터 레이어">
          <PreviewSection
            phaseId="2-A"
            title="ticketApi"
            file="src/client/api/ticketApi.ts"
            noVisual
          />
          <PreviewSection
            phaseId="2-B"
            title="useTickets"
            file="src/client/hooks/useTickets.ts"
            noVisual
          />
        </PhaseGroup>

        {/* ── Phase 3: 보드 핵심 ── */}
        <PhaseGroup id="phase-3" phaseNum="3" title="보드 핵심 컴포넌트">
          <PreviewSection
            phaseId="3-A"
            title="TicketCard"
            file="src/client/components/board/TicketCard.tsx"
          >
            <TicketCardPreview />
          </PreviewSection>
          <PreviewSection
            phaseId="3-B"
            title="Column (ColumnHeader 포함)"
            file="src/client/components/board/Column.tsx"
          >
            <ColumnPreview />
          </PreviewSection>
        </PhaseGroup>

        {/* ── Phase 4: 기능 컴포넌트 ── */}
        <PhaseGroup id="phase-4" phaseNum="4" title="기능 컴포넌트">
          <PreviewSection
            phaseId="4-A"
            title="TicketForm"
            file="src/client/components/ticket/TicketForm.tsx"
          >
            <TicketFormPreview />
          </PreviewSection>
          <PreviewSection
            phaseId="4-B"
            title="TicketModal"
            file="src/client/components/ticket/TicketModal.tsx"
          >
            <TicketModalPreview />
          </PreviewSection>
          <PreviewSection
            phaseId="4-C"
            title="BoardHeader"
            file="src/client/components/board/BoardHeader.tsx"
          />
          <PreviewSection
            phaseId="4-D"
            title="FilterBar"
            file="src/client/components/board/FilterBar.tsx"
          />
        </PhaseGroup>

        {/* ── Phase 5: 컨테이너 + 페이지 ── */}
        <PhaseGroup id="phase-5" phaseNum="5" title="컨테이너 + 페이지">
          <PreviewSection
            phaseId="5-A"
            title="Board (DndContext + DragOverlay)"
            file="src/client/components/board/Board.tsx"
          >
            <BoardPreview />
          </PreviewSection>
          <PreviewSection
            phaseId="5-B"
            title="BoardContainer"
            file="src/client/components/board/BoardContainer.tsx"
          />
        </PhaseGroup>

        {/* ── Mock data inspector ── */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              background: '#6b7280',
              color: '#fff',
              fontSize: 12,
              fontWeight: 700,
              padding: '3px 10px',
              borderRadius: 6,
            }}>
              Mock
            </span>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#111827', margin: 0 }}>
              목 데이터 참조
            </h2>
          </div>
          <div style={{
            background: '#1f2937',
            borderRadius: 12,
            padding: '16px 20px',
            overflowX: 'auto',
          }}>
            <pre style={{
              margin: 0,
              fontSize: 12,
              lineHeight: 1.6,
              color: '#d1fae5',
              fontFamily: 'ui-monospace, "Cascadia Code", monospace',
            }}>
              {JSON.stringify({ MOCK_BOARD }, null, 2)}
            </pre>
          </div>
        </section>

      </main>
    </div>
  )
}
