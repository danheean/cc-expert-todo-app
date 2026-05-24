'use client'

interface SearchBarProps {
  value: string
  onChange: (v: string) => void
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="search-bar">
      <input
        type="search"
        role="searchbox"
        aria-label="검색"
        placeholder="검색..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="search-bar__input"
      />
      {value && (
        <button
          type="button"
          aria-label="지우기"
          className="search-bar__clear"
          onClick={() => onChange('')}
        >
          ✕
        </button>
      )}
    </div>
  )
}
