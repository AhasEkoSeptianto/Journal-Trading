const express = require('express');
const multer = require('multer');
const {
  cloudinary,
  isCloudinaryConfigured,
  uploadFolder,
} = require('../config/cloudinary');

const router = express.Router();

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_TYPES.has(file.mimetype)) {
      const err = new Error('Format file harus berupa gambar (JPG, PNG, WEBP, atau GIF)');
      err.statusCode = 400;
      return cb(err);
    }
    cb(null, true);
  },
});

router.get('/status', (_req, res) => {
  res.json({
    configured: isCloudinaryConfigured,
    provider: 'cloudinary',
    max_file_size_mb: 5,
    folder: uploadFolder,
  });
});

router.post(
  '/image',
  (req, res, next) => {
    upload.single('file')(req, res, (err) => {
      if (err) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          err.statusCode = 400;
          err.message = 'Ukuran gambar maksimal 5 MB';
        }
        return next(err);
      }
      next();
    });
  },
  async (req, res, next) => {
    try {
      if (!isCloudinaryConfigured) {
        return res.status(503).json({
          error:
            'Cloudinary belum dikonfigurasi. Isi CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, dan CLOUDINARY_API_SECRET di backend/.env atau environment Render.',
          code: 'CLOUDINARY_NOT_CONFIGURED',
        });
      }

      if (!req.file) {
        return res.status(400).json({ error: 'File gambar tidak ditemukan' });
      }

      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: uploadFolder,
            resource_type: 'image',
            transformation: [{ quality: 'auto', fetch_format: 'auto' }],
          },
          (error, uploadResult) => {
            if (error) return reject(error);
            resolve(uploadResult);
          }
        );
        stream.end(req.file.buffer);
      });

      res.status(201).json({
        url: result.secure_url,
        public_id: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
        bytes: result.bytes,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/image', async (req, res, next) => {
  try {
    if (!isCloudinaryConfigured) {
      return res.status(503).json({ error: 'Cloudinary belum dikonfigurasi' });
    }
    const publicId = req.body?.public_id || req.query?.public_id;
    if (!publicId || typeof publicId !== 'string') {
      return res.status(400).json({ error: 'public_id wajib diisi' });
    }
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
    });
    res.json({ deleted: result.result === 'ok', result: result.result });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
