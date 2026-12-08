'use client'

import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/api/client'

export interface Branch {
  branchId: string
  branchName: string
}

// Fetch the distinct branches once. Shared by every tab that filters by branch.
export function useBranches(): Branch[] {
  const [branches, setBranches] = useState<Branch[]>([])
  useEffect(() => {
    apiClient.branches
      .list()
      .then((response) => setBranches(response.data ?? []))
      .catch(() => undefined)
  }, [])
  return branches
}

// The business's full store list (not just stores that already have orders).
// Used where a record is assigned to a store, e.g. expenses and purchases.
export function useAvailableBranches(): Branch[] {
  const [branches, setBranches] = useState<Branch[]>([])
  useEffect(() => {
    apiClient.branches
      .available()
      .then((response) => setBranches(response.data ?? []))
      .catch(() => undefined)
  }, [])
  return branches
}

/**
 * Branch filter dropdown. Renders nothing while there's only one branch, so
 * single-store dashboards look exactly as before.
 */
export default function BranchSelect({
  branches,
  value,
  onChange
}: {
  branches: Branch[]
  value: string
  onChange: (branchId: string) => void
}) {
  if (branches.length <= 1) return null
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="ml-3 px-4 py-2 rounded-sm border border-[#DCDCDC] bg-[#F0F1F2] text-[#6B7280] text-xs"
    >
      <option value="">All branches</option>
      {branches.map((branch) => (
        <option key={branch.branchId} value={branch.branchId}>
          {branch.branchName}
        </option>
      ))}
    </select>
  )
}
