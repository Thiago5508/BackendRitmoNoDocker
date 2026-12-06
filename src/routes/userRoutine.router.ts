
import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";

import {
  criarRotinaParticularController,
  listarRotinasParticularesController,
  buscarRotinaParticularController,
  atualizarRotinaParticularController,
  excluirRotinaParticularController,
} from "../controllers/userRoutine/userRoutine.controller.js";

const router = Router();

router.post( "/",authMiddleware,criarRotinaParticularController);
router.get("/",authMiddleware,listarRotinasParticularesController);
router.get("/:usuarioId",authMiddleware,buscarRotinaParticularController);
router.put("/:usuarioId",authMiddleware,atualizarRotinaParticularController);
router.delete("/:usuarioId",authMiddleware,excluirRotinaParticularController);

export default router;
