import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import env from './env.js';
import AppError from '../utils/AppError.js';

const BASE_UPLOAD_DIR = path.resolve(process.cwd(), env.uploadDir);
export const GALLERY_UPLOAD_DIR = path.join(BASE_UPLOAD_DIR, 'gallery');
export const CANDIDATES_UPLOAD_DIR = path.join(BASE_UPLOAD_DIR, 'candidates');

for (const dir of [BASE_UPLOAD_DIR, GALLERY_UPLOAD_DIR, CANDIDATES_UPLOAD_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

const IMAGE_MIME_EXT = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/webp': '.webp',
};

const galleryStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, GALLERY_UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = IMAGE_MIME_EXT[file.mimetype] || path.extname(file.originalname).toLowerCase();
    cb(null, `gallery-${crypto.randomUUID()}${ext}`);
  },
});

export const galleryUpload = multer({
  storage: galleryStorage,
  limits: {
    fileSize: env.maxFileSizeMb * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const expectedExt = IMAGE_MIME_EXT[file.mimetype];
    if (!expectedExt || !['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) {
      return cb(new AppError('Only PNG, JPG, JPEG, and WEBP images are allowed.', 400));
    }
    return cb(null, true);
  },
});

const DOC_MIME_MAP = {
  'application/pdf': ['.pdf'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
};

const candidateStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, CANDIDATES_UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    cb(null, `doc-${crypto.randomUUID()}${ext}`);
  },
});

export const candidateUpload = multer({
  storage: candidateStorage,
  limits: {
    fileSize: env.maxFileSizeMb * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const allowedExts = DOC_MIME_MAP[file.mimetype];
    if (!allowedExts || !allowedExts.includes(ext)) {
      return cb(
        new AppError(
          'Unsupported document format. Allowed formats: PDF, DOC, DOCX, PNG, JPG.',
          400
        )
      );
    }
    if (file.fieldname === 'resume' && !['.pdf', '.doc', '.docx'].includes(ext)) {
      return cb(new AppError('Resume/CV must be a PDF, DOC, or DOCX file.', 400));
    }
    return cb(null, true);
  },
});
