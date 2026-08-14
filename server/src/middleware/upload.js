import multer from 'multer'

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024

// Buffered in memory so storageService stays the only place that knows about disk vs. S3.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_FILE_SIZE_BYTES } })

export default upload
