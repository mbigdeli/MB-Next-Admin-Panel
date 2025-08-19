"use client"

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Filter, X } from "lucide-react"
import { ColumnConfig } from "./types"

interface FilterPopoverProps {
  column: ColumnConfig
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onApplyFilter: (filterValue: any) => void
  onClearFilter: () => void
  currentFilter?: any
  children: React.ReactNode
}

// Helper function to get default filter values
function getDefaultFilterValue(type: string) {
  switch (type) {
    case 'text':
      return { text: '', matchType: 'contains' }
    case 'number-range':
      return { min: '', max: '' }
    case 'date-range':
      return { startDate: '', endDate: '' }
    case 'boolean':
      return { values: [] }
    case 'multi-select':
      return { values: [] }
    default:
      return {}
  }
}

export function FilterPopover({
  column,
  isOpen,
  onOpenChange,
  onApplyFilter,
  onClearFilter,
  currentFilter,
  children
}: FilterPopoverProps) {
  const [filterValue, setFilterValue] = useState<any>(currentFilter || getDefaultFilterValue(column.type))
  const [isDirty, setIsDirty] = useState(false)

  useEffect(() => {
    setFilterValue(currentFilter || getDefaultFilterValue(column.type))
    setIsDirty(false)
  }, [currentFilter, column.type])

  const handleValueChange = (value: any) => {
    setFilterValue(value)
    setIsDirty(true)
  }

  const handleApply = () => {
    onApplyFilter(filterValue)
    setIsDirty(false)
    onOpenChange(false)
  }

  const handleClear = () => {
    onClearFilter()
    setIsDirty(false)
    onOpenChange(false)
  }

  const renderFilterContent = () => {
    switch (column.type) {
      case 'text':
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Filter by {column.label}</Label>
              <Input
                placeholder="Enter text to filter..."
                value={filterValue.text || ''}
                onChange={(e) => handleValueChange({ ...filterValue, text: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Match type</Label>
              <div className="space-y-2">
                {['contains', 'starts with', 'ends with', 'exact match'].map((type) => (
                  <div key={type} className="flex items-center space-x-2">
                    <Checkbox
                      id={`${column.key}-${type}`}
                      checked={filterValue.matchType === type}
                      onCheckedChange={() => handleValueChange({ ...filterValue, matchType: type })}
                    />
                    <Label htmlFor={`${column.key}-${type}`} className="text-sm">{type}</Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )

      case 'number-range':
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Filter by {column.label}</Label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  placeholder="Min"
                  value={filterValue.min || ''}
                  onChange={(e) => handleValueChange({ ...filterValue, min: e.target.value })}
                />
                <Input
                  type="number"
                  placeholder="Max"
                  value={filterValue.max || ''}
                  onChange={(e) => handleValueChange({ ...filterValue, max: e.target.value })}
                />
              </div>
            </div>
          </div>
        )

      case 'date-range':
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Filter by {column.label}</Label>
              <div className="space-y-2">
                <Input
                  type="date"
                  placeholder="Start date"
                  value={filterValue.startDate || ''}
                  onChange={(e) => handleValueChange({ ...filterValue, startDate: e.target.value })}
                />
                <Input
                  type="date"
                  placeholder="End date"
                  value={filterValue.endDate || ''}
                  onChange={(e) => handleValueChange({ ...filterValue, endDate: e.target.value })}
                />
              </div>
            </div>
          </div>
        )

      case 'boolean':
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Filter by {column.label}</Label>
              <div className="space-y-2">
                {['true', 'false'].map((value) => (
                  <div key={value} className="flex items-center space-x-2">
                    <Checkbox
                      id={`${column.key}-${value}`}
                      checked={filterValue.values.includes(value)}
                      onCheckedChange={(checked) => {
                        const newValues = checked
                          ? [...filterValue.values, value]
                          : filterValue.values.filter((v: string) => v !== value)
                        handleValueChange({ ...filterValue, values: newValues })
                      }}
                    />
                    <Label htmlFor={`${column.key}-${value}`} className="text-sm capitalize">{value}</Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )

      case 'multi-select':
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Filter by {column.label}</Label>
              <div className="space-y-2">
                {(column.options || []).map((option) => (
                  <div key={String(option)} className="flex items-center space-x-2">
                    <Checkbox
                      id={`${column.key}-${option}`}
                      checked={filterValue.values.includes(option)}
                      onCheckedChange={(checked) => {
                        const newValues = checked
                          ? [...filterValue.values, option]
                          : filterValue.values.filter((v: any) => v !== option)
                        handleValueChange({ ...filterValue, values: newValues })
                      }}
                    />
                    <Label htmlFor={`${column.key}-${option}`} className="text-sm">{String(option)}</Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )

      default:
        return (
          <div className="p-4">
            <p className="text-sm text-muted-foreground">
              Filter type not supported yet
            </p>
          </div>
        )
    }
  }

  return (
    <Popover open={isOpen} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        {children}
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="start">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Filter {column.label}</h4>
            {currentFilter && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClear}
                className="h-6 w-6 p-0"
              >
                <X className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>
        
        <div className="p-4">
          {renderFilterContent()}
        </div>

        <div className="p-4 border-t flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleApply} disabled={!isDirty}>
            Apply
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
