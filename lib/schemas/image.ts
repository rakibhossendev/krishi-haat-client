const ALLOWED_IMAGE_TYPES = new Set<string>([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
])

export const MAX_UPLOAD_IMAGE_BYTES = 5 * 1024 * 1024

/** Shared client-side image validation matching the server's ImageBB rules. */
export function validateImageUpload(
  file: File | null,
  label = "Image"
): string | null {
  if (!file) {
    return `${label} is required`
  }
  if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    return "Invalid image type. Use JPEG, PNG, WebP, or GIF"
  }
  if (file.size <= 0) {
    return "Image file cannot be empty"
  }
  if (file.size > MAX_UPLOAD_IMAGE_BYTES) {
    return "Image size must not exceed 5 MB"
  }
  return null
}
