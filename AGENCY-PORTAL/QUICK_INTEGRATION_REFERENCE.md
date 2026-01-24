# Quick Integration Reference

## 5-Step Integration Process

### Step 1: Import Hooks
```typescript
import { useItems } from '@/hooks/useItems'
import { Loader2, AlertCircle } from 'lucide-react'
```

### Step 2: Replace Mock Data
```typescript
// DELETE THIS:
// const mockItems = [...]
// const filteredItems = mockItems.filter(...)

// ADD THIS:
const { data, isLoading, isError } = useItems(filters)
const items = data?.data || []
```

### Step 3: Add Loading/Error States
```typescript
if (isLoading) return <LoadingSpinner />
if (isError) return <ErrorMessage />
```

### Step 4: Update Render
```typescript
// CHANGE:
{mockItems.map(item => ...)}

// TO:
{items.map((item: any) => ...)}
```

### Step 5: Connect Mutations
```typescript
const createItem = useCreateItem()

const handleSubmit = async (data) => {
  try {
    await createItem.mutateAsync(data)
    toast.success('Success!')
  } catch {
    toast.error('Failed!')
  }
}
```

---

## Copy-Paste Templates

### Loading State
```typescript
if (isLoading) {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center space-y-4">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="text-muted-foreground">Loading...</p>
      </div>
    </div>
  )
}
```

### Error State
```typescript
if (isError) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-12">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <h3 className="text-lg font-semibold mb-2">Failed to load data</h3>
        <p className="text-muted-foreground text-center">
          There was an error loading the data. Please try again.
        </p>
      </CardContent>
    </Card>
  )
}
```

### Empty State
```typescript
if (items.length === 0) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-12">
        <Icon className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No items found</h3>
        <p className="text-muted-foreground">Try adjusting your filters.</p>
        <Button variant="outline" onClick={clearFilters}>
          Clear Filters
        </Button>
      </CardContent>
    </Card>
  )
}
```

### Mutation Handler
```typescript
const mutation = useMutationHook()

const handleAction = async (data) => {
  try {
    await mutation.mutateAsync(data)
    toast.success('Action completed successfully')
    navigate('/success-page')
  } catch (error) {
    toast.error('Action failed. Please try again.')
  }
}
```

### Button with Loading
```typescript
<Button
  onClick={handleAction}
  disabled={mutation.isPending}
>
  {mutation.isPending ? (
    <>
      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      Loading...
    </>
  ) : (
    'Click Me'
  )}
</Button>
```

---

## Hook Quick Reference

### Lists
```typescript
const { data, isLoading, isError } = useItems(filters)
const items = data?.data || []
const total = data?.total || 0
```

### Single Item
```typescript
const { id } = useParams()
const { data, isLoading, isError } = useItem(id)
const item = data?.data
```

### Create
```typescript
const create = useCreateItem()
await create.mutateAsync(newItemData)
```

### Update
```typescript
const update = useUpdateItem()
await update.mutateAsync({ id, data: updates })
```

### Delete
```typescript
const deleteItem = useDeleteItem()
await deleteItem.mutateAsync(id)
```

---

## By Page Type

### List Page
```typescript
import { useState, useMemo } from 'react'
import { useItems } from '@/hooks/useItems'

const [searchQuery, setSearchQuery] = useState('')
const [statusFilter, setStatusFilter] = useState('all')

const filters = useMemo(() => ({
  search: searchQuery || undefined,
  status: statusFilter !== 'all' ? statusFilter : undefined
}), [searchQuery, statusFilter])

const { data, isLoading, isError } = useItems(filters)
const items = data?.data || []

if (isLoading) return <LoadingSpinner />
if (isError) return <ErrorMessage />

return (
  <div>
    <Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
    <Select value={statusFilter} onValueChange={setStatusFilter}>
      {/* options */}
    </Select>
    {items.map(item => <ItemCard key={item.id} item={item} />)}
  </div>
)
```

### Detail Page
```typescript
import { useParams } from 'react-router-dom'
import { useItem } from '@/hooks/useItems'

const { id } = useParams()
const { data, isLoading, isError } = useItem(id)
const item = data?.data

if (isLoading) return <LoadingSpinner />
if (isError || !item) return <NotFound />

return <ItemDetails item={item} />
```

### Form Page (Create/Edit)
```typescript
import { useNavigate } from 'react-router-dom'
import { useCreateItem } from '@/hooks/useItems'
import { toast } from 'sonner'

const navigate = useNavigate()
const createItem = useCreateItem()

const handleSubmit = async (formData) => {
  try {
    await createItem.mutateAsync(formData)
    toast.success('Item created successfully')
    navigate('/items')
  } catch (error) {
    toast.error('Failed to create item')
  }
}

return (
  <form onSubmit={handleSubmit}>
    {/* form fields */}
    <Button type="submit" disabled={createItem.isPending}>
      {createItem.isPending ? 'Creating...' : 'Create Item'}
    </Button>
  </form>
)
```

---

## Common Patterns

### With Pagination
```typescript
const [page, setPage] = useState(1)
const limit = 20

const { data, isLoading } = useItems({ page, limit })
const items = data?.data || []
const totalPages = Math.ceil((data?.total || 0) / limit)
```

### With Multiple Filters
```typescript
const [filters, setFilters] = useState({
  search: '',
  status: 'all',
  category: 'all',
  dateFrom: '',
  dateTo: ''
})

const apiFilters = useMemo(() => {
  const f: any = {}
  if (filters.search) f.search = filters.search
  if (filters.status !== 'all') f.status = filters.status
  if (filters.category !== 'all') f.category = filters.category
  if (filters.dateFrom) f.dateFrom = filters.dateFrom
  if (filters.dateTo) f.dateTo = filters.dateTo
  return f
}, [filters])

const { data } = useItems(apiFilters)
```

### With URL Query Params
```typescript
import { useSearchParams } from 'react-router-dom'

const [searchParams] = useSearchParams()
const ids = searchParams.get('ids')?.split(',') || []
const status = searchParams.get('status') || 'all'
```

---

## Troubleshooting

### Data not showing?
1. Check: `const items = data?.data || []` (need `?.data`)
2. Check: Hook called at top level (not in if/loop)
3. Check: TypeScript types (use `any` if needed)

### Filters not working?
1. Use `useMemo` for filter object
2. Reset page to 1 when changing filters
3. Check API expects the filter format you're sending

### Mutations not updating UI?
1. Hooks auto-invalidate (no manual refetch needed)
2. Check toast shows success/error
3. Check network tab for API call

### TypeScript errors?
1. Use `(item: any)` for map functions
2. Add `|| []` for undefined arrays
3. Use optional chaining `data?.property`

---

## Before/After Example

### BEFORE (Mock):
```typescript
const mockItems = [{ id: 1, name: 'Item 1' }]
const [search, setSearch] = useState('')
const filtered = mockItems.filter(i => i.name.includes(search))

return (
  <div>
    <input value={search} onChange={e => setSearch(e.target.value)} />
    {filtered.map(item => <div key={item.id}>{item.name}</div>)}
  </div>
)
```

### AFTER (API):
```typescript
import { useItems } from '@/hooks/useItems'

const [search, setSearch] = useState('')
const { data, isLoading, isError } = useItems({ search })
const items = data?.data || []

if (isLoading) return <Loader2 className="animate-spin" />
if (isError) return <p>Error loading items</p>

return (
  <div>
    <input value={search} onChange={e => setSearch(e.target.value)} />
    {items.map((item: any) => <div key={item.id}>{item.name}</div>)}
  </div>
)
```

---

## Done! Follow these patterns for all remaining pages.
