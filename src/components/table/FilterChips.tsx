"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import { ColumnConfig } from "./types"

interface FilterChipsProps {
  activeFilters: { [key: string]: any }
  columns: ColumnConfig[]
  onRemoveFilter: (columnKey: string) => void
  onClearAllFilters: () => void
}

export function FilterChips({
  activeFilters,
  columns,
  onRemoveFilter,
  onClearAllFilters
}: FilterChipsProps) {
  const hasActiveFilters = Object.keys(activeFilters).length > 0

  if (!hasActiveFilters) return null

  const renderFilterValue = (columnKey: string, filterValue: any) => {
    const column = columns.find(col => col.key === columnKey)
    if (!column) return 'Unknown filter'

    switch (column.type) {
      case 'text':
        return `${filterValue.text} (${filterValue.matchType})`
      
      case 'number-range':
        const parts = []
        if (filterValue.min) parts.push(`≥ ${filterValue.min}`)
        if (filterValue.max) parts.push(`≤ ${filterValue.max}`)
        return parts.join(' and ')
      
      case 'date-range':
        const dateParts = []
        if (filterValue.startDate) dateParts.push(`from ${filterValue.startDate}`)
        if (filterValue.endDate) dateParts.push(`to ${filterValue.endDate}`)
        return dateParts.join(' ')
      
      case 'boolean':
      case 'multi-select':
        if (Array.isArray(filterValue.values) && filterValue.values.length > 0) {
          return filterValue.values.join(', ')
        }
        return 'No values selected'
      
      default:
        return JSON.stringify(filterValue)
    }
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-sm text-muted-foreground">Active filters:</span>
      
      {Object.entries(activeFilters).map(([columnKey, filterValue]) => {
        const column = columns.find(col => col.key === columnKey)
        if (!column) return null

        return (
          <Badge
            key={columnKey}
            variant="secondary"
            className="flex items-center gap-1 px-2 py-1"
          >
            <span className="font-medium">{column.label}:</span>
            <span className="text-xs">{renderFilterValue(columnKey, filterValue)}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onRemoveFilter(columnKey)}
              className="h-4 w-4 p-0 hover:bg-muted/50 ml-1"
            >
              <X className="h-3 w-3" />
            </Button>
          </Badge>
        )
      })}
      
      <Button
        variant="ghost"
        size="sm"
        onClick={onClearAllFilters}
        className="text-xs text-muted-foreground hover:text-foreground"
      >
        Clear all
      </Button>
    </div>
  )
}
