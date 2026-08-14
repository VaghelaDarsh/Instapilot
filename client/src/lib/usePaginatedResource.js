import { useCallback, useEffect, useState } from 'react'

/**
 * Central list-state hook shared by every paginated page (Instagram Pages, Media Library,
 * Notifications, Automation, Team, ...). Wraps page/limit/sort/filter/search state and the
 * fetch lifecycle around any API function that returns `{ data, meta }` from the server's
 * shared pagination contract, so no feature has to reimplement this itself.
 *
 * @param {(params: object) => Promise<{data: any[], meta?: object}>} fetcher
 * @param {object} [initialParams]
 */
export default function usePaginatedResource(fetcher, initialParams = {}) {
  const [params, setParams] = useState({ page: 1, limit: 20, ...initialParams })
  const [data, setData] = useState([])
  const [meta, setMeta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  const paramsKey = JSON.stringify(params)

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    fetcher(JSON.parse(paramsKey))
      .then((res) => {
        setData(res.data || [])
        setMeta(res.meta || null)
      })
      .catch((err) => setError(err.response?.data?.error || 'Failed to load data'))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetcher, paramsKey, reloadToken])

  useEffect(() => {
    load()
  }, [load])

  const setPage = (page) => setParams((prev) => ({ ...prev, page }))
  const setSort = (sort) => setParams((prev) => ({ ...prev, sort, page: 1 }))
  const setFilters = (nextFilters) => setParams((prev) => ({ ...prev, ...nextFilters, page: 1 }))
  const setSearch = (search) => setParams((prev) => ({ ...prev, search, page: 1 }))
  const reload = () => setReloadToken((token) => token + 1)

  return { data, setData, meta, loading, error, params, setPage, setSort, setFilters, setSearch, reload }
}
