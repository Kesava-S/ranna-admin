import { useState } from 'react'

interface UploadResult {
  url: string
  key: string
}

export function useR2Upload() {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const uploadFile = async (
    file: File,
    branch: string,
    posterId: string
  ): Promise<UploadResult | null> => {
    setUploading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('branch', branch)
      formData.append('posterId', posterId)

      const response = await fetch('/api/store-display/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Upload failed')
        return null
      }

      return { url: data.url, key: data.key }
    } catch (err) {
      setError('Upload failed. Check your connection.')
      return null
    } finally {
      setUploading(false)
    }
  }

  const deleteFile = async (key: string): Promise<boolean> => {
    try {
      const response = await fetch('/api/store-display/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key }),
      })
      return response.ok
    } catch {
      return false
    }
  }

  return { uploadFile, deleteFile, uploading, error }
}
