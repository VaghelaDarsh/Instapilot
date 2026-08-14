const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20
const MAX_LIMIT = 200

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const castFilterValue = (raw, type) => {
  switch (type) {
    case 'number':
      return Number(raw)
    case 'boolean':
      return raw === 'true'
    case 'date':
      return new Date(raw)
    default:
      return raw
  }
}

/**
 * Parses page/limit/sort/search/filter/date-range query params into a Mongo-ready shape.
 * This is the single source of truth every `list*` controller should use so pagination,
 * sorting and filtering behave identically across the whole API.
 *
 * @param {object} query - req.query
 * @param {object} options
 * @param {string[]} [options.allowedSort] - fields sortable via ?sort=field or ?sort=-field
 * @param {Record<string, 'string'|'number'|'boolean'|'date'>} [options.allowedFilters] - whitelisted exact-match filters
 * @param {string[]} [options.searchFields] - fields to case-insensitive search across via ?search=
 * @param {string} [options.dateField] - field that ?from=&to= range-filter against
 * @param {string} [options.defaultSort] - default sort, e.g. '-createdAt'
 * @param {number} [options.maxLimit] - override the global max page size
 */
export const parseListQuery = (query = {}, options = {}) => {
  const {
    allowedSort = [],
    allowedFilters = {},
    searchFields = [],
    dateField,
    defaultSort = '-createdAt',
    maxLimit = MAX_LIMIT,
  } = options

  const page = Math.max(parseInt(query.page, 10) || DEFAULT_PAGE, 1)
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || DEFAULT_LIMIT, 1), maxLimit)
  const skip = (page - 1) * limit

  const sort = {}
  String(query.sort || defaultSort)
    .split(',')
    .map((field) => field.trim())
    .filter(Boolean)
    .forEach((field) => {
      const direction = field.startsWith('-') ? -1 : 1
      const key = field.replace(/^-/, '')
      if (allowedSort.includes(key)) sort[key] = direction
    })

  const filter = {}
  Object.entries(allowedFilters).forEach(([field, type]) => {
    const raw = query[field]
    if (raw === undefined || raw === '') return
    filter[field] = castFilterValue(raw, type)
  })

  if (dateField && (query.from || query.to)) {
    filter[dateField] = {}
    if (query.from) filter[dateField].$gte = new Date(query.from)
    if (query.to) filter[dateField].$lte = new Date(query.to)
  }

  if (query.search && searchFields.length) {
    const regex = new RegExp(escapeRegExp(String(query.search)), 'i')
    filter.$or = searchFields.map((field) => ({ [field]: regex }))
  }

  return { page, limit, skip, sort, filter }
}

/** Builds the `meta` block returned alongside paginated `data`. */
export const buildMeta = (page, limit, total) => ({
  page,
  limit,
  total,
  totalPages: Math.max(Math.ceil(total / limit), 1),
  hasNextPage: page * limit < total,
  hasPrevPage: page > 1,
})

/** In-memory pagination for small embedded-array resources (e.g. team members) that aren't a top-level collection. */
export const paginateArray = (items, { page = DEFAULT_PAGE, limit = DEFAULT_LIMIT } = {}) => {
  const total = items.length
  const start = (page - 1) * limit
  return { data: items.slice(start, start + limit), meta: buildMeta(page, limit, total) }
}
