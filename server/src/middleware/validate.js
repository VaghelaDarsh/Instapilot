import { ZodError } from 'zod'

/**
 * Validates req.body/req.query/req.params against Zod schemas before the controller runs.
 * Usage: router.post('/', validate({ body: createPostSchema }), createPost)
 */
export const validate = (schemas = {}) => (req, res, next) => {
  try {
    if (schemas.body) req.body = schemas.body.parse(req.body)
    if (schemas.query) req.query = schemas.query.parse(req.query)
    if (schemas.params) req.params = schemas.params.parse(req.params)
    next()
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.errors.map((e) => ({ path: e.path.join('.'), message: e.message })),
      })
    }
    next(error)
  }
}
