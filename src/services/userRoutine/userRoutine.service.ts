
import { isValidObjectId } from "mongoose";
import { UserModel } from "../../models/user.model.js";
import { weekdays, type DiaSemana } from "../../types/weekdays.js";
import { UserRoutineModel } from "../../models/userRoutine.model.js";

type TreinoDia = {
  icon: string;
  descricao: string;
};

type Treinos = Partial<Record<DiaSemana, TreinoDia>>;

// Validar dias da semana
function validarDiasSemana(dias: unknown): dias is DiaSemana[] {
  return (
    Array.isArray(dias) &&
    dias.length > 0 &&
    dias.every((dia) => weekdays.includes(dia)) &&
    new Set(dias).size === dias.length
  );
}

// Validar treinos
function validarTreinos(treinos: unknown): treinos is Treinos {
  if (
    typeof treinos !== "object" ||
    treinos === null ||
    Array.isArray(treinos)
  ) {
    return false;
  }

  return Object.entries(treinos).every(([dia, treino]) => {
    if (!weekdays.includes(dia as DiaSemana)) {
      return false;
    }

    if (
      typeof treino !== "object" ||
      treino === null ||
      Array.isArray(treino)
    ) {
      return false;
    }

    const item = treino as Record<string, unknown>;

    return (
      typeof item.icon === "string" &&
      item.icon.trim().length > 0 &&
      typeof item.descricao === "string"
    );
  });
}

// Validar existência do usuário na empresa
async function validarUsuario(
  usuarioId: string,
  empresaId: string
) {
  if (!isValidObjectId(usuarioId)) {
    throw new Error("ID de usuário inválido.");
  }

  const usuario = await UserModel.findOne({
    _id: usuarioId,
    empresaId,
  });

  if (!usuario) {
    throw new Error("Usuário não encontrado nesta empresa.");
  }

  return usuario;
}

// Criar rotina particular
export async function criarRotinaParticular(
  empresaId: string,
  usuarioId: string,
  diasSemana: DiaSemana[],
  treinos: unknown = {}
) {
  if (!validarDiasSemana(diasSemana)) {
    throw new Error("Informe dias válidos e sem duplicidade.");
  }

  if (!validarTreinos(treinos)) {
    throw new Error("Os dados dos treinos são inválidos.");
  }

  await validarUsuario(usuarioId, empresaId);

  const rotinaExistente = await UserRoutineModel.findOne({
    empresaId,
    usuarioId,
  });

  if (rotinaExistente) {
    throw new Error("Este usuário já possui uma rotina particular.");
  }

  return await UserRoutineModel.create({
    empresaId,
    usuarioId,
    diasSemana,
    treinos,
  });
}

// Listar rotinas particulares da empresa
export async function listarRotinasParticulares(
  empresaId: string
) {
  return await UserRoutineModel.find({
    empresaId,
  })
    .populate("usuarioId", "nome nivel telefone")
    .sort({ createdAt: -1 });
}

// Buscar rotina particular de um usuário
export async function buscarRotinaParticular(
  usuarioId: string,
  empresaId: string
) {
  await validarUsuario(usuarioId, empresaId);

  return await UserRoutineModel.findOne({
    empresaId,
    usuarioId,
  }).populate("usuarioId", "nome nivel");
}

// Atualizar rotina particular
export async function atualizarRotinaParticular(
  usuarioId: string,
  empresaId: string,
  diasSemana: DiaSemana[],
  treinos?: unknown
) {
  if (!validarDiasSemana(diasSemana)) {
    throw new Error("Informe dias válidos e sem duplicidade.");
  }

  await validarUsuario(usuarioId, empresaId);

  const dadosAtualizacao: {
    diasSemana: DiaSemana[];
    treinos?: Treinos;
  } = {
    diasSemana,
  };

  if (treinos !== undefined) {
    if (!validarTreinos(treinos)) {
      throw new Error("Os dados dos treinos são inválidos.");
    }

    dadosAtualizacao.treinos = treinos;
  }

  const rotina = await UserRoutineModel.findOneAndUpdate(
    {
      empresaId,
      usuarioId,
    },
    {
      $set: dadosAtualizacao,
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!rotina) {
    throw new Error("Rotina particular não encontrada.");
  }

  return rotina;
}

// Excluir rotina particular
export async function excluirRotinaParticular(
  usuarioId: string,
  empresaId: string
) {
  await validarUsuario(usuarioId, empresaId);

  const rotina = await UserRoutineModel.findOneAndDelete({
    empresaId,
    usuarioId,
  });

  if (!rotina) {
    throw new Error("Rotina particular não encontrada.");
  }

  return rotina;
}
