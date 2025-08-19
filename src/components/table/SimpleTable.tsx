"use client"

import { useState } from 'react'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowUpDown, ArrowUp, ArrowDown, Search, X, Filter } from "lucide-react"
import { ColumnConfig } from "./types"
import { FilterPopover } from "./FilterPopover"
import { FilterChips } from "./FilterChips"
import { cn } from "@/lib/utils"

interface SimpleTableProps<T> {
  columns: ColumnConfig[]
  data: T[]
  loading?: boolean
  actionButtons?: (row: T) => React.ReactNode
  emptyState?: React.ReactNode
  pageSizeOptions?: number[]
  defaultPageSize?: number
}

export function SimpleTable<T extends Record<string, any>>({
  columns,
  data,
  loading = false,
  actionButtons,
  emptyState,
  pageSizeOptions = [15, 30, 50, 80, 100],
  defaultPageSize = 15
}: SimpleTableProps<T>) {
  // Sorting state
  const [sortColumn, setSortColumn] = useState<string | null>(null)
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('')
  
  // Filter state
  const [activeFilters, setActiveFilters] = useState<{ [key: string]: any }>({})
  const [filterPopoverOpen, setFilterPopoverOpen] = useState<string | null>(null)
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(defaultPageSize)

  // Handle sorting
  const handleSort = (columnKey: string) => {
    if (sortColumn === columnKey) {
      // Cycle through: asc -> desc -> no sort
      if (sortDirection === 'asc') {
        setSortDirection('desc')
      } else {
        setSortColumn(null)
        setSortDirection('asc')
      }
    } else {
      setSortColumn(columnKey)
      setSortDirection('asc')
    }
  }

  // Apply column-specific filter logic
  const applyColumnFilter = (value: any, filterValue: any, filterType: string): boolean => {
    switch (filterType) {
      case 'text':
        if (!filterValue.text) return true
        const text = String(value).toLowerCase()
        const filterText = filterValue.text.toLowerCase()
        
        switch (filterValue.matchType) {
          case 'contains':
            return text.includes(filterText)
          case 'starts with':
            return text.startsWith(filterText)
          case 'ends with':
            return text.endsWith(filterText)
          case 'exact match':
            return text === filterText
          default:
            return text.includes(filterText)
        }
      
      case 'number-range':
        const numValue = Number(value)
        if (isNaN(numValue)) return false
        
        if (filterValue.min && numValue < Number(filterValue.min)) return false
        if (filterValue.max && numValue > Number(filterValue.max)) return false
        return true
      
      case 'date-range':
        const dateValue = new Date(value)
        if (isNaN(dateValue.getTime())) return false
        
        if (filterValue.startDate && dateValue < new Date(filterValue.startDate)) return false
        if (filterValue.endDate && dateValue > new Date(filterValue.endDate)) return false
        return true
      
      case 'boolean':
        if (filterValue.values.length === 0) return true
        return filterValue.values.includes(String(value))
      
      case 'multi-select':
        if (filterValue.values.length === 0) return true
        return filterValue.values.includes(value)
      
      default:
        return true
    }
  }

  // Filter data by search query and column filters
  const filteredData = data.filter(row => {
    // Apply global search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim()
      const hasSearchMatch = columns.some(column => {
        const value = row[column.key]
        if (value === null || value === undefined) return false
        const stringValue = String(value).toLowerCase()
        return stringValue.includes(query)
      })
      if (!hasSearchMatch) return false
    }
    
    // Apply column-specific filters
    for (const [columnKey, filterValue] of Object.entries(activeFilters)) {
      const column = columns.find(col => col.key === columnKey)
      if (!column || !column.filterable) continue
      
      const value = row[columnKey]
      if (!applyColumnFilter(value, filterValue, column.type)) {
        return false
      }
    }
    
    return true
  })

  // Sort filtered data
  const sortedData = [...filteredData].sort((a, b) => {
    if (!sortColumn) return 0
    
    const aValue = a[sortColumn]
    const bValue = b[sortColumn]
    
    if (aValue === null || aValue === undefined) return 1
    if (bValue === null || bValue === undefined) return -1
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue)
    }
    
    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  // Pagination logic
  const totalItems = sortedData.length
  const totalPages = Math.ceil(totalItems / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = startIndex + pageSize
  const paginatedData = sortedData.slice(startIndex, endIndex)

  // Reset to first page when search or page size changes
  const resetToFirstPage = () => setCurrentPage(1)

  // Handle page size change
  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize)
    resetToFirstPage()
  }

  // Handle page navigation
  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  // Handle filters
  const handleApplyFilter = (columnKey: string, filterValue: any) => {
    setActiveFilters(prev => ({ ...prev, [columnKey]: filterValue }))
    resetToFirstPage()
  }

  const handleRemoveFilter = (columnKey: string) => {
    setActiveFilters(prev => {
      const newFilters = { ...prev }
      delete newFilters[columnKey]
      return newFilters
    })
    resetToFirstPage()
  }

  const handleClearAllFilters = () => {
    setActiveFilters({})
    resetToFirstPage()
  }

  const openFilterPopover = (columnKey: string) => {
    setFilterPopoverOpen(columnKey)
  }

  if (loading) {
    return (
      <div className="rounded-md border p-8">
        <div className="flex items-center justify-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Search and Page Size Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search all columns..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                resetToFirstPage()
              }}
              className="pl-10"
            />
          </div>
          
          {searchQuery && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setSearchQuery('')}
              className="flex items-center gap-2"
            >
              <X className="h-4 w-4" />
              Clear
            </Button>
          )}
        </div>

        {/* Page Size Selector */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Show:</span>
          <Select value={pageSize.toString()} onValueChange={(value) => handlePageSizeChange(Number(value))}>
            <SelectTrigger className="w-20 h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pageSizeOptions.map(size => (
                <SelectItem key={size} value={size.toString()}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="text-sm text-muted-foreground">per page</span>
        </div>
      </div>

      {/* Filter Chips */}
      <FilterChips
        activeFilters={activeFilters}
        columns={columns}
        onRemoveFilter={handleRemoveFilter}
        onClearAllFilters={handleClearAllFilters}
      />

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.key}>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{column.label}</span>
                    <div className="flex items-center gap-1">
                      {column.sortable && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleSort(column.key)}
                          className="h-6 w-6 p-0 hover:bg-muted/50"
                        >
                          {sortColumn === column.key ? (
                            sortDirection === 'asc' ? (
                              <ArrowUp className="h-3 w-3" />
                            ) : (
                              <ArrowDown className="h-3 w-3" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3 w-3 text-muted-foreground" />
                          )}
                        </Button>
                      )}
                                             {column.filterable && (
                         <FilterPopover
                           column={column}
                           isOpen={filterPopoverOpen === column.key}
                           onOpenChange={(open) => setFilterPopoverOpen(open ? column.key : null)}
                           onApplyFilter={(filterValue) => handleApplyFilter(column.key, filterValue)}
                           onClearFilter={() => handleRemoveFilter(column.key)}
                           currentFilter={activeFilters[column.key]}
                         >
                           <Button
                             variant="ghost"
                             size="sm"
                             className={cn(
                               "h-6 w-6 p-0 hover:bg-muted/50",
                               activeFilters[column.key] && "text-primary bg-primary/10"
                             )}
                             title="Filter"
                           >
                             <Filter className="h-3 w-3" />
                           </Button>
                         </FilterPopover>
                       )}
                    </div>
                  </div>
                </TableHead>
              ))}
              {actionButtons && <TableHead className="w-12"></TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length + (actionButtons ? 1 : 0)} className="text-center py-8">
                  {emptyState || "No data found"}
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((row, index) => (
                <TableRow key={row.id || index} className="hover:bg-muted/50">
                  {columns.map((column) => (
                    <TableCell key={column.key}>
                      {column.render ? column.render(row[column.key], row) : row[column.key]}
                    </TableCell>
                  ))}
                  {actionButtons && (
                    <TableCell>
                      {actionButtons(row)}
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Showing {startIndex + 1} to {Math.min(endIndex, totalItems)} of {totalItems} results
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage <= 1}
            >
              Previous
            </Button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum
                if (totalPages <= 5) {
                  pageNum = i + 1
                } else if (currentPage <= 3) {
                  pageNum = i + 1
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i
                } else {
                  pageNum = currentPage - 2 + i
                }
                
                return (
                  <Button
                    key={pageNum}
                    variant={currentPage === pageNum ? "default" : "outline"}
                    size="sm"
                    onClick={() => goToPage(pageNum)}
                    className="w-8 h-8 p-0"
                  >
                    {pageNum}
                  </Button>
                )
              })}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage >= totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}

    </div>
  )
}
