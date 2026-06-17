import { Router } from 'express';
import { getAIItinerary, handleAIChat } from './ai.controller';

const router = Router();

// Public routes for AI features
router.post('/planner', getAIItinerary);
router.post('/chat', handleAIChat);

export default router;
