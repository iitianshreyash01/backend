import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';
import { analyzeImage } from '../utils/aiHelper.js';
import sharp from 'sharp';

const router = express.Router();

router.post('/image', verifyToken, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    const imageBuffer = await sharp(req.file.buffer).resize(800, 800, { fit: 'inside' }).jpeg({ quality: 80 }).toBuffer();
    const base64Image = imageBuffer.toString('base64');
    const analysis = await analyzeImage(base64Image);
    res.json({ message: 'Image uploaded successfully', analysis, filename: req.file.originalname });
  } catch (error) {
    console.error('Image upload error:', error);
    res.status(500).json({ error: 'Upload failed', message: error.message });
  }
});

router.post('/document', verifyToken, upload.single('document'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No document uploaded' });
    res.json({ message: 'Document uploaded successfully', filename: req.file.originalname, size: req.file.size });
  } catch (error) {
    res.status(500).json({ error: 'Upload failed', message: error.message });
  }
});

router.post('/analyze', verifyToken, upload.array('files', 5), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) return res.status(400).json({ error: 'No files uploaded' });
    const analyses = [];
    for (const file of req.files) {
      if (file.mimetype.startsWith('image/')) {
        const imageBuffer = await sharp(file.buffer).resize(800, 800, { fit: 'inside' }).jpeg({ quality: 80 }).toBuffer();
        const base64Image = imageBuffer.toString('base64');
        const analysis = await analyzeImage(base64Image);
        analyses.push({ filename: file.originalname, type: 'image', analysis });
      }
    }
    res.json({ message: 'Files analyzed successfully', analyses });
  } catch (error) {
    console.error('File analysis error:', error);
    res.status(500).json({ error: 'Analysis failed', message: error.message });
  }
});

export default router;