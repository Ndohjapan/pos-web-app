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
