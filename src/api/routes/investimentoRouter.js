import { Router } from 'express';
import InvestimentoController from '../controllers/investimentoController.js';

const router = Router();

router.post('/', InvestimentoController.create);
router.get('/', InvestimentoController.index);
router.get('/:id', InvestimentoController.show);
router.put('/:id', InvestimentoController.update);
router.delete('/:id', InvestimentoController.destroy);
router.post('/:id/resgatar', InvestimentoController.resgatar);

export default router;