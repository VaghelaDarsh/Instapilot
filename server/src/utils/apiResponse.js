/** Central response shape: { success, data, meta? } — every controller should respond through these. */
export const ok = (res, data, meta) => res.json(meta ? { success: true, data, meta } : { success: true, data })

export const created = (res, data) => res.status(201).json({ success: true, data })

export const noContent = (res) => res.json({ success: true, data: null })

export const fail = (res, status, error, details) =>
  res.status(status).json(details ? { success: false, error, details } : { success: false, error })
