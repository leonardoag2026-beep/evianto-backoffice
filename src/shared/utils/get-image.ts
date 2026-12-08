
/**
 * Builds the full image URL from the backend server
 * @param imageName - The image filename (without extension)
 * @param extension - The image file extension (e.g., 'jpg', 'png')
 * @returns The complete URL to access the image
 * 
 * @example
 * getImageUrl('profile-pic', 'jpg')
 * // Returns: 'http://localhost:3000/assets/profile-pic.jpg'
 */
export const getImageUrl = (imageName: string, extension: string): string => {
  // Determine the base URL based on the environment
  const isDevelopment = import.meta.env.MODE === 'development';
  const baseURL = isDevelopment 
    ? import.meta.env.VITE_BACKEND_URL 
    : import.meta.env.VITE_BACKEND_URL;

  // Remove leading dot from extension if present
  const cleanExtension = extension.startsWith('.') ? extension.slice(1) : extension;

  // Build and return the complete image URL
  return `${baseURL}/assets/${imageName}.${cleanExtension}`;
};

/**
 * Builds the full image URL from an image object
 * @param image - Object containing image name and extension
 * @returns The complete URL to access the image
 * 
 * @example
 * getImageUrlFromObject({ name: 'profile-pic', extension: 'jpg' })
 * // Returns: 'http://localhost:3000/assets/profile-pic.jpg'
 */
export const getImageUrlFromObject = (image: { name: string; extension: string }): string => {
  return getImageUrl(image.name, image.extension);
};

/**
 * Builds the full image URL with optional fallback
 * @param image - Object containing image name and extension (can be undefined)
 * @param fallbackUrl - Optional fallback URL if image is not provided
 * @returns The complete URL to access the image or the fallback URL
 * 
 * @example
 * getImageUrlWithFallback(undefined, '/placeholder.png')
 * // Returns: '/placeholder.png'
 * 
 * getImageUrlWithFallback({ name: 'logo', extension: 'png' })
 * // Returns: 'http://localhost:3000/assets/logo.png'
 */
export const getImageUrlWithFallback = (
  image?: { name: string; extension: string },
  fallbackUrl?: string
): string => {
  if (!image) {
    return fallbackUrl || '';
  }
  return getImageUrlFromObject(image);
};
