
import { Schema, model } from "mongoose";
import { weekdays } from "../types/weekdays.js";

const treinoDiaSchema = new Schema(
  {
    icon: {
      type: String,
      required: true,
      trim: true,
    },
    descricao: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    _id: false,
  }
);

const userRoutineSchema = new Schema(
  {
    empresaId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    usuarioId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    diasSemana: {
      type: [
        {
          type: String,
          enum: weekdays,
        },
      ],
      required: true,
      validate: {
        validator: (dias: string[]) =>
          dias.length > 0 &&
          new Set(dias).size === dias.length,
        message: "Informe dias válidos e sem duplicidade.",
      },
    },

    treinos: {
      type: Map,
      of: treinoDiaSchema,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Apenas uma rotina particular por usuário
userRoutineSchema.index(
  { empresaId: 1, usuarioId: 1 },
  { unique: true }
);

export const UserRoutineModel = model(
  "UserRoutine",
  userRoutineSchema
);
