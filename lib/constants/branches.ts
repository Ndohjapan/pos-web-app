// Canonical list of the business's stores. The desktop app pulls this at first
// setup so cashiers pick from a dropdown instead of typing (which was error
// prone). To add a store, add a line here and redeploy the cloud — every
// desktop then sees it without an app update.
export interface CanonicalBranch {
  branchId: string
  branchName: string
}

export const CANONICAL_BRANCHES: CanonicalBranch[] = [
  { branchId: 'restaurant', branchName: 'Restaurant' },
  { branchId: 'walk-in-store', branchName: 'Walk-in Store' }
]

// Display name for a stored branchId; falls back to the id for unknown stores.
export const getBranchName = (branchId?: string | null): string =>
  CANONICAL_BRANCHES.find((b) => b.branchId === branchId)?.branchName ?? branchId ?? ''
