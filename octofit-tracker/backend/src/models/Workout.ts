import { Schema, model } from 'mongoose';

// Required fields keep workout entries complete, and positive duration prevents invalid suggestions.
const workoutSchema = new Schema({
  title: { type: String, required: true, trim: true },
  focus: { type: String, required: true, trim: true },
  minutes: { type: Number, required: true, min: 1 },
  difficulty: { type: String, required: true, trim: true },
});

export const Workout = model('Workout', workoutSchema);
