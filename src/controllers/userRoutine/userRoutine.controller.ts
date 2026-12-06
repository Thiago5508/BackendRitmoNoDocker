
import type { Request, Response } from "express";

import {
  criarRotinaParticular,
  listarRotinasParticulares,
  buscarRotinaParticular,
  atualizarRotinaParticular,
  excluirRotinaParticular,
} from "../../services/userRoutine/userRoutine.service.js";

// Criar rotina particular (somente professor)
export async function criarRotinaParticularController(
  req: Request,
  res: Response
) {
  try {
    if (!req.user.isProfessor) {
      return res.status(403).json({
        message: "Apenas professores podem criar rotinas particulares.",
      });
    }

    const { usuarioId, diasSemana, treinos } = req.body;

    if (!usuarioId) {
      return res.status(400).json({
        message: "Informe o ID do usuário.",
      });
    }

    const rotina = await criarRotinaParticular(
      req.user.empresaId,
      usuarioId,
      diasSemana,
      treinos
    );

    return res.status(201).json(rotina);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro interno.";

    return res.status(400).json({ message });
  }
}

// Listar rotinas particulares da empresa (somente professor)
export async function listarRotinasParticularesController(
  req: Request,
  res: Response
) {
  try {
    if (!req.user.isProfessor) {
      return res.status(403).json({
        message: "Apenas professores podem listar rotinas particulares.",
      });
    }

    const rotinas = await listarRotinasParticulares(
      req.user.empresaId
    );

    return res.status(200).json(rotinas);
  } catch (error) {
    console.error("Erro ao listar rotinas particulares:", error);

    return res.status(500).json({
      message: "Erro ao listar rotinas particulares.",
    });
  }
}

// Consultar rotina particular de um usuário
export async function buscarRotinaParticularController(
  req: Request,
  res: Response
) {
  try {
    const { usuarioId } = req.params;

    // Professor pode consultar a rotina de outros usuários.
    // Usuário comum só pode consultar a própria rotina.
    const idConsulta = req.user.isProfessor
      ? usuarioId
      : req.user.userId;

    const rotina = await buscarRotinaParticular(
      idConsulta as string,
      req.user.empresaId
    );

    if (!rotina) {
      return res.status(404).json({
        message: "Rotina particular não encontrada.",
      });
    }

    return res.status(200).json(rotina);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro interno.";

    return res.status(400).json({ message });
  }
}

// Atualizar rotina particular (somente professor)
export async function atualizarRotinaParticularController(
  req: Request,
  res: Response
) {
  try {
    if (!req.user.isProfessor) {
      return res.status(403).json({
        message: "Apenas professores podem atualizar rotinas particulares.",
      });
    }

    const { diasSemana, treinos } = req.body;

    const rotina = await atualizarRotinaParticular(
      req.params.usuarioId as string,
      req.user.empresaId,
      diasSemana,
      treinos
    );

    return res.status(200).json(rotina);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro interno.";

    return res.status(400).json({ message });
  }
}

// Excluir rotina particular (somente professor)
export async function excluirRotinaParticularController(
  req: Request,
  res: Response
) {
  try {
    if (!req.user.isProfessor) {
      return res.status(403).json({
        message: "Apenas professores podem excluir rotinas particulares.",
      });
    }

    await excluirRotinaParticular(
      req.params.usuarioId as string,
      req.user.empresaId
    );

    return res.status(200).json({
      message: "Rotina particular excluída com sucesso. O usuário voltará a utilizar a rotina geral do seu nível.",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro interno.";

    return res.status(400).json({ message });
  }
}
