const { v2: cloudinary } = require('cloudinary');

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;
const uploadFolder = process.env.CLOUDINARY_FOLDER || 'jurnalprop/entry-charts';

const isPlaceholder = (val) =>
  !val ||
  val.includes('your-cloud-name') ||
  val.includes('your-api-key') ||
  val.includes('your-api-secret');

const isCloudinaryConfigured =
  Boolean(cloudName && apiKey && apiSecret) &&
  !isPlaceholder(cloudName) &&
  !isPlaceholder(apiKey) &&
  !isPlaceholder(apiSecret);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  uploadFolder,
};
