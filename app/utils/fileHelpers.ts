import type { DocumentFilePayload } from '../../shared/types/contract'

const MAX_IMAGE_DIMENSION = 2000
const MAX_PDF_BYTES = 4 * 1024 * 1024 // 4 MB safe limit for serverless hosting

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize))
  }
  return btoa(binary)
}

async function compressImageFile(file: File): Promise<DocumentFilePayload> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const objectUrl = URL.createObjectURL(file)

    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      let { width, height } = img
      if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
        const scale = Math.min(MAX_IMAGE_DIMENSION / width, MAX_IMAGE_DIMENSION / height)
        width = Math.round(width * scale)
        height = Math.round(height * scale)
      }

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Could not initialize image canvas.'))
        return
      }

      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(0, 0, width, height)
      ctx.drawImage(img, 0, 0, width, height)

      const dataUrl = canvas.toDataURL('image/jpeg', 0.86)
      const base64 = dataUrl.split(',')[1] || ''
      resolve({
        name: file.name,
        mimeType: 'image/jpeg',
        base64
      })
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error(`Could not read image file "${file.name}".`))
    }

    img.src = objectUrl
  })
}

export async function fileToPayload(file: File): Promise<DocumentFilePayload> {
  const mime = file.type.toLowerCase()
  const isPdf = mime === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  const isImage = mime.startsWith('image/')

  if (!isPdf && !isImage) {
    throw new Error(`Unsupported file "${file.name}". Please upload a PDF or a photo (JPG, PNG, WebP).`)
  }

  if (isPdf) {
    if (file.size > MAX_PDF_BYTES) {
      throw new Error(
        `"${file.name}" is larger than 4 MB. Please compress the PDF or upload photos of the key pages.`
      )
    }
    const buffer = await file.arrayBuffer()
    return {
      name: file.name,
      mimeType: 'application/pdf',
      base64: arrayBufferToBase64(buffer)
    }
  }

  // Compress large camera photos so printed-page uploads are fast and sharp
  if (file.size > 900_000) {
    return compressImageFile(file)
  }

  const buffer = await file.arrayBuffer()
  return {
    name: file.name,
    mimeType: mime === 'image/jpg' ? 'image/jpeg' : mime,
    base64: arrayBufferToBase64(buffer)
  }
}

export async function fetchSamplePayload(
  url: string,
  name: string,
  mimeType: string
): Promise<DocumentFilePayload> {
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Could not load sample file "${name}".`)
  }
  const buffer = await res.arrayBuffer()
  return {
    name,
    mimeType,
    base64: arrayBufferToBase64(buffer)
  }
}
