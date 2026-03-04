import { Model, Schema } from "mongoose";
import { db } from "../config/db";

const ColorStatsSchema = new Schema(
  {
    white: { type: Number, default: 0 },
    black: { type: Number, default: 0 },
  },
  { _id: false }
);

const YearSchema = new Schema(
  {
    all: { type: ColorStatsSchema, default: () => ({}) },
    months: {
      type: Map,
      of: ColorStatsSchema,
      default: {},
    },
  },
  { _id: false }
);

const ModeSchema = new Schema(
  {
    all: { type: ColorStatsSchema, default: () => ({}) },
    years: {
      type: Map,
      of: YearSchema,
      default: {},
    },
  },
  { _id: false }
);

const ResultSchema = new Schema(
  {
    type: Schema.Types.Mixed,
    of: ModeSchema,
    default: {},
  },
  { _id: false }
);

const PlayerSchema = new Schema({
  name: { type: String, required: true },
  wins: {
    type: Map,
    of: ModeSchema,
    default: {},
  },
  losses: {
    type: Map,
    of: ModeSchema,
    default: {},
},
});

export const Player =  db.model("Player", PlayerSchema);