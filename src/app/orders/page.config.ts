// This file configures the orders page to be rendered dynamically
// This prevents Next.js from trying to statically generate this page
// which would fail due to client hooks like useSearchParams()

export const dynamic = 'force-dynamic'
export const dynamicParams = true
export const revalidate = 0 // Disable cache completely
