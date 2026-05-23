'use client'

import Button from '@/client/components/ui/Button'

interface BoardHeaderProps {
  onCreateClick: () => void
}

export default function BoardHeader({ onCreateClick }: BoardHeaderProps) {
  return (
    <header className="board-header">
      <span className="board-header__logo">Tika</span>
      <input
        type="text"
        placeholder="검색 (준비 중)"
        disabled
        className="board-header__search"
        aria-label="티켓 검색"
      />
      <Button variant="primary" size="sm" onClick={onCreateClick}>
        + 새 업무
      </Button>
    </header>
  )
}
