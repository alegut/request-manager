// src/domains/users/ui/users-table.columns.ts

import type { ColDef } from 'ag-grid-community'
import type { User } from '../domain/user'

export const usersTableColumns: ColDef<User>[] = [
  { field: 'id', sortable: true },
  { field: 'name', sortable: true, filter: true },
  { field: 'username', sortable: true, filter: true },
  { field: 'email', sortable: true, filter: true },
]
