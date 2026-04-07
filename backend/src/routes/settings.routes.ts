import { Router } from 'express';
import {
  getSettings,
  updateSettings,
  testClaudeConnection,
  testTelegramConnection,
  exportBackup,
  restoreBackup,
  generateKeywords,
} from '../controllers/settings.controller';

const router = Router();

router.get('/', getSettings);
router.put('/', updateSettings);
router.post('/test/claude', testClaudeConnection);
router.post('/test/telegram', testTelegramConnection);
router.post('/generate-keys', generateKeywords);
router.get('/backup', exportBackup);
router.post('/restore', restoreBackup);

export default router;
