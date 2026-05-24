'use client'

import Button from '@/client/components/ui/Button'
import SearchBar from './SearchBar'

interface BoardHeaderProps {
  onCreateClick: () => void
  searchQuery: string
  onSearchChange: (v: string) => void
}

export default function BoardHeader({ onCreateClick, searchQuery, onSearchChange }: BoardHeaderProps) {
  return (
    <header className="board-header">
      <span className="board-header__logo">Tika</span>
      <SearchBar value={searchQuery} onChange={onSearchChange} />
      <Button variant="primary" size="sm" onClick={onCreateClick}>
        + 새 업무
      </Button>
    </header>
  )
}
