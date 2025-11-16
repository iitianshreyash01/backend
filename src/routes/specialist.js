import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import { chatWithSpecialist } from '../utils/aiHelper.js';

const router = express.Router();

const specialists = {
  1: { name: 'General Practitioner', specialty: 'General Medicine' },
  2: { name: 'Cardiologist', specialty: 'Cardiology' },
  3: { name: 'Dermatologist', specialty: 'Dermatology' },
  4: { name: 'Neurologist', specialty: 'Neurology' },
  5: { name: 'Orthopedic Specialist', specialty: 'Orthopedics' },
  6: { name: 'Pediatrician', specialty: 'Pediatrics' },
  7: { name: 'Gynecologist', specialty: 'Gynecology' },
  8: { name: 'Psychiatrist', specialty: 'Psychiatry' },
  9: { name: 'Gastroenterologist', specialty: 'Gastroenterology' },
  10: { name: 'Pulmonologist', specialty: 'Pulmonology' },
  11: { name: 'Endocrinologist', specialty: 'Endocrinology' },
  12: { name: 'Urologist', specialty: 'Urology' },
  13: { name: 'Ophthalmologist', specialty: 'Ophthalmology' },
  14: { name: 'ENT Specialist', specialty: 'Otorhinolaryngology' },
  15: { name: 'Rheumatologist', specialty: 'Rheumatology' },
  16: { name: 'Nephrologist', specialty: 'Nephrology' },
  17: { name: 'Oncologist', specialty: 'Oncology' },
  18: { name: 'Allergist', specialty: 'Allergy & Immunology' },
  19: { name: 'Infectious Disease Specialist', specialty: 'Infectious Diseases' },
  20: { name: 'Emergency Medicine', specialty: 'Emergency Care' },
  21: { name: 'Nutritionist', specialty: 'Nutrition' },
  22: { name: 'Physical Therapist', specialty: 'Physical Therapy' }
};

router.get('/list', verifyToken, async (req, res) => {
  try {
    res.json({ specialists: Object.values(specialists) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/chat', verifyToken, async (req, res) => {
  try {
    const { specialistId, message, history } = req.body;
    const specialist = specialists[specialistId];
    if (!specialist) return res.status(404).json({ error: 'Specialist not found' });
    const response = await chatWithSpecialist(specialist.name, message, history);
    res.json({ response });
  } catch (error) {
    console.error('Specialist chat error:', error);
    res.status(500).json({ error: 'Chat failed', message: error.message });
  }
});

export default router;