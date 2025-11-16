import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';
import { analyzeSymptoms, analyzeImage } from '../utils/aiHelper.js';
import sharp from 'sharp';

const router = express.Router();

router.post('/analyze', verifyToken, upload.array('files', 5), async (req, res) => {
  try {
    const { symptoms } = req.body;
    let fileAnalysis = null;

    if (req.files && req.files.length > 0) {
      const imageFiles = req.files.filter(f => f.mimetype.startsWith('image/'));
      if (imageFiles.length > 0) {
        const firstImage = imageFiles[0];
        const imageBuffer = await sharp(firstImage.buffer).resize(800, 800, { fit: 'inside' }).jpeg({ quality: 80 }).toBuffer();
        const base64Image = imageBuffer.toString('base64');
        fileAnalysis = await analyzeImage(base64Image);
      }
    }

    const analysis = await analyzeSymptoms(symptoms, fileAnalysis);
    res.json(analysis);
  } catch (error) {
    console.error('Symptom analysis error:', error);
    res.status(500).json({ error: 'Analysis failed', message: error.message });
  }
});

router.post('/followup', verifyToken, async (req, res) => {
  try {
    const questions = [
      'How long have you been experiencing these symptoms?',
      'Have you taken any medication for this?',
      'Do you have any allergies or pre-existing conditions?',
      'On a scale of 1-10, how severe is your discomfort?'
    ];
    res.json({ questions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;