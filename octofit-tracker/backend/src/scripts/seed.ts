import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { Activity, Team, User, Workout } from '../models/index.js';

const TEAM_FIXTURES = {
  octocats: { name: 'Octocats', mascot: 'Mona' },
  robocats: { name: 'Robocats', mascot: 'Hubot' },
} as const;

const USER_FIXTURES = {
  mona: { name: 'Mona', email: 'mona@example.com', fitnessGoal: 'endurance' },
  hubot: { name: 'Hubot', email: 'hubot@example.com', fitnessGoal: 'strength' },
} as const;

const ACTIVITY_FIXTURES = {
  monaRun: { type: 'run', minutes: 40, points: 40, occurredAt: new Date('2026-01-10T12:00:00.000Z') },
  hubotCycle: { type: 'cycle', minutes: 25, points: 25, occurredAt: new Date('2026-01-11T12:00:00.000Z') },
} as const;

const WORKOUT_FIXTURES = {
  intervals: { title: 'Intervals', focus: 'endurance', minutes: 30, difficulty: 'moderate' },
  strengthCircuit: { title: 'Strength Circuit', focus: 'strength', minutes: 30, difficulty: 'moderate' },
} as const;

// Seed stable demo records without clearing data owned by the application.
async function upsertDemoUser(name: string, email: string, teamId: InstanceType<typeof Team>['_id'], fitnessGoal: string) {
  const previousUser = await User.findOne({ email }).select('_id team');
  if (previousUser?.team && previousUser.team.toString() !== teamId.toString()) {
    await Team.updateOne({ _id: previousUser.team }, { $pull: { members: previousUser._id } });
  }
  const user = await User.findOneAndUpdate(
    { email },
    { $set: { name, email, team: teamId, fitnessGoal } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  await Team.updateOne({ _id: teamId }, { $addToSet: { members: user._id } });
  return user;
}

export async function seed() {
  await connectDatabase();
  try {
    // Fixture keys are natural values so rerunning the seed updates, rather than duplicates, demo data.
    const octocats = await Team.findOneAndUpdate(
      { name: TEAM_FIXTURES.octocats.name },
      { $set: TEAM_FIXTURES.octocats },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    const robocats = await Team.findOneAndUpdate(
      { name: TEAM_FIXTURES.robocats.name },
      { $set: TEAM_FIXTURES.robocats },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    const mona = await upsertDemoUser(
      USER_FIXTURES.mona.name,
      USER_FIXTURES.mona.email,
      octocats._id,
      USER_FIXTURES.mona.fitnessGoal,
    );
    const hubot = await upsertDemoUser(
      USER_FIXTURES.hubot.name,
      USER_FIXTURES.hubot.email,
      robocats._id,
      USER_FIXTURES.hubot.fitnessGoal,
    );

    await Activity.updateOne(
      { user: mona._id, team: octocats._id, ...ACTIVITY_FIXTURES.monaRun },
      { $set: { user: mona._id, team: octocats._id, ...ACTIVITY_FIXTURES.monaRun } },
      { upsert: true },
    );
    await Activity.updateOne(
      { user: hubot._id, team: robocats._id, ...ACTIVITY_FIXTURES.hubotCycle },
      { $set: { user: hubot._id, team: robocats._id, ...ACTIVITY_FIXTURES.hubotCycle } },
      { upsert: true },
    );
    await Workout.updateOne(
      { title: WORKOUT_FIXTURES.intervals.title },
      { $set: WORKOUT_FIXTURES.intervals },
      { upsert: true },
    );
    await Workout.updateOne(
      { title: WORKOUT_FIXTURES.strengthCircuit.title },
      { $set: WORKOUT_FIXTURES.strengthCircuit },
      { upsert: true },
    );
  } finally {
    await disconnectDatabase();
  }
}

if (process.argv[1]?.endsWith('seed.ts')) {
  await seed();
}
