import { Router } from 'express';
import GrupoController from '../controllers/grupoController.js';

const router = Router();

router.post('/', GrupoController.create);
router.get('/', GrupoController.index);
router.get('/:id', GrupoController.show);
router.put('/:id', GrupoController.update);
router.delete('/:id', GrupoController.destroy);

export default router;
