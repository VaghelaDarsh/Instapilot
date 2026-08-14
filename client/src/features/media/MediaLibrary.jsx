import { useEffect, useMemo, useRef, useState } from 'react'
import Modal from '../../components/ui/Modal.jsx'
import { fetchMedia, uploadMediaFile, deleteMediaAsset } from './api.js'
import styles from './MediaLibrary.module.css'

const FOLDERS = ['Generated Images', 'Videos', 'Reels', 'Drafts', 'Published']

const getFileName = (url) => decodeURIComponent(url.split('/').pop() || 'file')

export default function MediaLibrary() {
  const [activeFolder, setActiveFolder] = useState(null) // null = All
  const [media, setMedia] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const [isModalOpen, setModalOpen] = useState(false)
  const [file, setFile] = useState(null)
  const [uploadFolder, setUploadFolder] = useState(FOLDERS[0])
  const [uploading, setUploading] = useState(false)
  const [formError, setFormError] = useState('')
  const fileInputRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')

    fetchMedia(activeFolder)
      .then((res) => !cancelled && setMedia(res.data))
      .catch((err) => !cancelled && setError(err.response?.data?.error || 'Failed to load media'))
      .finally(() => !cancelled && setLoading(false))

    return () => {
      cancelled = true
    }
  }, [activeFolder])

  const visibleMedia = useMemo(() => {
    if (!media) return []
    if (!search.trim()) return media
    const term = search.trim().toLowerCase()
    return media.filter((asset) => getFileName(asset.url).toLowerCase().includes(term))
  }, [media, search])

  const openModal = () => {
    setFile(null)
    setUploadFolder(activeFolder || FOLDERS[0])
    setFormError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    if (uploading) return
    setModalOpen(false)
  }

  const handleUpload = async () => {
    setFormError('')
    if (!file) {
      setFormError('Choose a file to upload.')
      return
    }

    setUploading(true)
    try {
      const res = await uploadMediaFile(file, uploadFolder)
      if (!activeFolder || activeFolder === uploadFolder) {
        setMedia((current) => [res.data, ...(current || [])])
      }
      setModalOpen(false)
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to upload file')
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this media asset? This cannot be undone.')) return
    try {
      await deleteMediaAsset(id)
      setMedia((current) => current.filter((asset) => asset._id !== id))
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete media asset')
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Media Library</h1>
          <p>Every asset InstaPilot has generated, organized automatically.</p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={openModal}>
            ⬆ Upload
          </button>
        </div>
      </div>

      <div className={styles.mediaToolbar}>
        <div className={styles.searchBar}>
          🔍
          <input placeholder="Search media..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className={styles.folderTabs}>
        <button
          type="button"
          className={`${styles.folderTab} ${activeFolder === null ? styles.folderTabActive : ''}`}
          onClick={() => setActiveFolder(null)}
        >
          All
        </button>
        {FOLDERS.map((folder) => (
          <button
            type="button"
            key={folder}
            className={`${styles.folderTab} ${activeFolder === folder ? styles.folderTabActive : ''}`}
            onClick={() => setActiveFolder(folder)}
          >
            {folder}
          </button>
        ))}
      </div>

      {loading ? (
        <div className={styles.mediaGrid}>
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className={styles.skeleton} />
          ))}
        </div>
      ) : error ? (
        <p className={styles.errorText}>{error}</p>
      ) : visibleMedia.length === 0 ? (
        <p className={styles.empty}>No media here yet. Upload something to get started.</p>
      ) : (
        <div className={styles.mediaGrid}>
          {visibleMedia.map((asset) => (
            <div key={asset._id} className={styles.mediaTile}>
              {asset.type === 'image' ? (
                <img className={styles.mediaImg} src={asset.url} alt={getFileName(asset.url)} />
              ) : (
                <span>🎬</span>
              )}
              <span className={styles.mediaTypeTag}>{asset.type}</span>
              <button type="button" className={styles.deleteBtn} onClick={() => handleDelete(asset._id)} aria-label="Delete">
                ✕
              </button>
              <div className={styles.overlay}>
                <span>{getFileName(asset.url)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        icon="⬆"
        title="Upload media"
        subtitle="Add images or video to your library, or drop them into a folder."
        submitLabel="Upload"
        onSubmit={handleUpload}
        submitting={uploading}
      >
        {formError && <div className={styles.formError}>{formError}</div>}

        <div className={styles.uploadDrop} onClick={() => fileInputRef.current?.click()}>
          <div className={styles.uploadIcon}>⬆</div>
          <b>{file ? file.name : 'Click to browse'}</b>
          <span>PNG, JPG, MP4 up to 50MB</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            hidden
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="media-folder">Save to folder</label>
          <select id="media-folder" value={uploadFolder} onChange={(e) => setUploadFolder(e.target.value)}>
            {FOLDERS.map((folder) => (
              <option key={folder} value={folder}>
                {folder}
              </option>
            ))}
          </select>
        </div>
      </Modal>
    </div>
  )
}
