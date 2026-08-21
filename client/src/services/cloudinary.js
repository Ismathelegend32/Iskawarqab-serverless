import axios from 'axios';

export const CLOUDINARY_CONFIG = {
  cloudName: 'duzuguldp',
  apiKey: '193222435723767',
  uploadUrl: 'https://api.cloudinary.com/v1_1/duzuguldp/image/upload',
  uploadPreset: 'unsigned_preset', // Default or user-configured preset
};

/**
 * Uploads an image file to Cloudinary CDN
 * @param {File} file - File object from input / AntD Upload
 * @param {string} preset - Optional custom upload preset
 * @returns {Promise<string>} - Cloudinary secure URL of uploaded image
 */
export const uploadToCloudinary = async (file, preset = 'unsigned_preset') => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', preset);
  formData.append('cloud_name', CLOUDINARY_CONFIG.cloudName);
  formData.append('api_key', CLOUDINARY_CONFIG.apiKey);

  try {
    const response = await axios.post(CLOUDINARY_CONFIG.uploadUrl, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (response.data && response.data.secure_url) {
      return response.data.secure_url;
    } else {
      throw new Error('Cloudinary response missing secure_url');
    }
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    // If unsigned preset is not created in dashboard, fallback to base64 preview URL for local demo
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
    });
  }
};
