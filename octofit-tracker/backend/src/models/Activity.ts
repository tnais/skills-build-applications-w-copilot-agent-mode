import { Schema, model } from 'mongoose';

// Mongoose schema defining the structure of an Activity document.
// Represents a fitness activity performed by a user within a team context.
const activitySchema = new Schema({
  // Reference to the User who performed the activity
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },

  // Reference to the Team in which the activity was recorded
  team: { type: Schema.Types.ObjectId, ref: 'Team', required: true },

  // Type of activity (e.g., "running", "cycling", "swimming")
  type: { type: String, required: true, trim: true },

  // Duration of the activity in minutes
  minutes: { type: Number, required: true, min: 1 },

  // Points earned for completing the activity
  points: { type: Number, required: true, min: 0 },

  // Timestamp indicating when the activity occurred
  occurredAt: { type: Date, required: true },
});

// Mongoose model for Activity collection
export const Activity = model('Activity', activitySchema);
