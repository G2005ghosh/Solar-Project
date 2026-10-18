import { Router, Request, Response } from 'express';
import { surveyService } from '../../services/survey.service';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const surveys = await surveyService.getSurveys();
  res.json(surveys);
});

router.post('/', async (req: Request, res: Response) => {
  const survey = await surveyService.bookSurvey(req.body);
  res.status(201).json(survey);
});

export default router;
