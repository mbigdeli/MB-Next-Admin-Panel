export type FilterType = 'text' | 'multi-select' | 'date-range' | 'number-range' | 'boolean'
export type SortDirection = 'asc' | 'desc' | null

export interface ColumnConfig {
  key: string
  label: string
  type: FilterType
  sortable?: boolean
  filterable?: boolean
  options?: string[] | number[] | boolean[]
  render?: (value: any, row: any) => React.ReactNode
}

export interface FilterState {
  [key: string]: any
}

export interface SortState {
  column: string | null
  direction: SortDirection
}

export interface PaginationInfo {
  page: number
  limit: number
  total: number
  totalPages: number
}
