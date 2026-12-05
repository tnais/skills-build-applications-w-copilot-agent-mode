import { Schema, model } from 'mongoose';

// Mongoose schema defining the structure of an Activity document.
// Represents a fitness activity performed by a user within a team context.
const activitySchema = new Schema({
  // Reference to the User who performed the activity
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  // Reference to the Team in which the activity was recorded
  team: { type: Schema.Types.ObjectId, ref: 'Team' },
  // Type of activity (e.g., "running", "cycling", "swimming")
  type: String,
  // Duration of the activity in minutes
  minutes: Number,
  // Points earned for completing the activity
  points: Number,
  // Timestamp indicating when the activity occurred
  occurredAt: Date,
});

// Mongoose model for Activity collection
export const Activity = model('Activity', activitySchema);
