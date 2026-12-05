import { Activity, Team, User, Workout } from '../models/index.js';

type ActivityInput = {
  userId?: unknown;
  teamId?: unknown;
  type?: unknown;
  minutes?: unknown;
};

type TeamInput = {
  name?: unknown;
  mascot?: unknown;
  members?: unknown;
};

function serviceError(message: string, status: number) {
  return Object.assign(new Error(message), { status });
}

// Validate ObjectId syntax before querying so malformed client input becomes a deliberate 400.
function isObjectId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  const { userId, teamId, type, minutes } = (input ?? {}) as ActivityInput;
  if (!isObjectId(userId) || !isObjectId(teamId)) {
    throw serviceError('userId and teamId must be valid IDs', 400);
  }
  if (typeof type !== 'string' || type.trim() === '') {
    throw serviceError('type is required', 400);
  }
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0) {
    throw serviceError('minutes must be a positive number', 400);
  }

  const [user, team] = await Promise.all([User.findById(userId), Team.findById(teamId)]);
  if (!user || !team) {
    throw serviceError('user and team must exist', 404);
  }

  // Points are derived from minutes rather than accepted from the request body.
  return Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

// Deduplicate membership IDs before checking them and creating the team.
export async function createTeam(input: unknown) {
  const { name, mascot, members } = (input ?? {}) as TeamInput;
  if (typeof name !== 'string' || name.trim() === '') {
    throw serviceError('name is required', 400);
  }
  if (typeof mascot !== 'string' || mascot.trim() === '') {
    throw serviceError('mascot is required', 400);
  }
  if (members !== undefined && (!Array.isArray(members) || !members.every(isObjectId))) {
    throw serviceError('members must contain valid user IDs', 400);
  }

  const memberIds = [...new Set((members ?? []) as string[])];
  const users = await User.find({ _id: { $in: memberIds } }).select('_id');
  if (users.length !== memberIds.length) {
    throw serviceError('all members must exist', 404);
  }

  return Team.create({
    name: name.trim(),
    mascot: mascot.trim(),
    members: memberIds,
  });
}

export async function getLeaderboard() {
  // Aggregate scores by team, then join names for a stable, readable tie-break.
  const rows = await Activity.aggregate<{ teamName: string; totalPoints: number }>([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    {
      $lookup: {
        from: Team.collection.name,
        localField: '_id',
        foreignField: '_id',
        as: 'team',
      },
    },
    { $unwind: '$team' },
    { $project: { _id: 0, teamName: '$team.name', totalPoints: 1 } },
    { $sort: { totalPoints: -1, teamName: 1 } },
  ]);
  return rows.map((row, index) => ({ ...row, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) {
    throw serviceError('No user matches that email', 404);
  }

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  // The user's stated goal takes precedence; recent activity infers a focus only as a fallback.
  const activityFocus = recentActivity?.type === 'strength'
    ? 'strength'
    : recentActivity?.type
      ? 'endurance'
      : undefined;
  const preferredFocus = user.fitnessGoal || activityFocus;
  const query = preferredFocus ? { focus: preferredFocus } : {};
  const workouts = await Workout.find(query).sort({ title: 1 }).lean();
  // Keep suggestions available when no workout matches the preferred focus.
  const fallbackWorkouts = workouts.length > 0 ? workouts : await Workout.find().sort({ title: 1 }).lean();

  // Explain the recommendation so the UI can expose why each result was selected.
  const reason = user.fitnessGoal
    ? `Matches the user's ${user.fitnessGoal} goal${recentActivity ? ` and recent ${recentActivity.type} activity` : ''}.`
    : `Based on recent ${recentActivity?.type ?? 'activity'} activity.`;

  return fallbackWorkouts.map((workout) => ({ ...workout, reason }));
}

export { User };
