-- ============================================================================
-- SideQuest — Seed Data (002_seed.sql)
-- 50 starter quests across all categories and difficulties.
-- All seeded quests are pre-approved so the generator works immediately.
-- ============================================================================

-- Create a system user for seed quests
insert into users (id, handle, emoji, total_xp)
values ('00000000-0000-0000-0000-000000000001', 'system', '🤖', 0)
on conflict (id) do nothing;

-- ============================================================================
-- EASY QUESTS (10–500 XP)
-- ============================================================================

insert into quests (title, description, difficulty, category, xp_reward, status, submitted_by) values

-- Mental
('Stay Hydrated', 'Get up right now and drink a full glass of water. Then drink another.', 'easy', 'mental', 10, 'approved', '00000000-0000-0000-0000-000000000001'),
('Phone-Free Hour', 'Put your phone in another room for 60 minutes. Do literally anything else.', 'easy', 'mental', 200, 'approved', '00000000-0000-0000-0000-000000000001'),
('Morning Pages', 'Write three pages of stream-of-consciousness thoughts in a notebook.', 'easy', 'mental', 300, 'approved', '00000000-0000-0000-0000-000000000001'),
('Meditate', 'Sit still and breathe for 10 minutes. No music. No phone. Just breath.', 'easy', 'mental', 250, 'approved', '00000000-0000-0000-0000-000000000001'),
('Read a Chapter', 'Read one full chapter of an actual physical book.', 'easy', 'mental', 200, 'approved', '00000000-0000-0000-0000-000000000001'),

-- Creative
('Doodle a Self-Portrait', 'Draw yourself without looking at a mirror. Be honest.', 'easy', 'creative', 150, 'approved', '00000000-0000-0000-0000-000000000001'),
('Write a Haiku', 'Compose a 5-7-5 syllable poem about your current room.', 'easy', 'creative', 100, 'approved', '00000000-0000-0000-0000-000000000001'),
('Cook Without a Recipe', 'Make any dish using only what is currently in your kitchen.', 'easy', 'creative', 300, 'approved', '00000000-0000-0000-0000-000000000001'),
('Photo Series', 'Take 5 photos of things that share the same color. Post the set.', 'easy', 'creative', 200, 'approved', '00000000-0000-0000-0000-000000000001'),
('Whistle a Tune', 'Whistle an entire song from memory, start to finish, no skipping.', 'easy', 'creative', 50, 'approved', '00000000-0000-0000-0000-000000000001'),

-- Adventure
('Touch Grass', 'Step outside and physically place your hand on grass. Yes really.', 'easy', 'adventure', 100, 'approved', '00000000-0000-0000-0000-000000000001'),
('Take a New Route', 'Walk or drive a route home you have never taken before.', 'easy', 'adventure', 200, 'approved', '00000000-0000-0000-0000-000000000001'),
('Be a Tourist', 'Visit a landmark in your own city you have never bothered to see.', 'easy', 'adventure', 200, 'approved', '00000000-0000-0000-0000-000000000001'),
('Sunrise Mission', 'Wake up before sunrise and watch it from start to finish.', 'easy', 'adventure', 400, 'approved', '00000000-0000-0000-0000-000000000001'),
('Coffee Shop Discovery', 'Try a coffee shop you have never been to before. Order their signature drink.', 'easy', 'adventure', 150, 'approved', '00000000-0000-0000-0000-000000000001'),

-- Social
('Compliment a Stranger', 'Give a sincere, specific compliment to someone you do not know.', 'easy', 'social', 200, 'approved', '00000000-0000-0000-0000-000000000001'),
('Call an Old Friend', 'Phone someone you have not spoken to in over a year. Just say hi.', 'easy', 'social', 300, 'approved', '00000000-0000-0000-0000-000000000001'),
('Music Discovery', 'Open a music app and listen to a playlist made by a stranger.', 'easy', 'social', 100, 'approved', '00000000-0000-0000-0000-000000000001'),
('Tip Generously', 'Tip a service worker at least 30%. Tell them why they earned it.', 'easy', 'social', 200, 'approved', '00000000-0000-0000-0000-000000000001'),
('Hand-Written Note', 'Write a thank-you note by hand and mail it. Yes, with a stamp.', 'easy', 'social', 250, 'approved', '00000000-0000-0000-0000-000000000001'),

-- Physical
('20 Pushups', 'Drop and give us 20. Right now.', 'easy', 'physical', 100, 'approved', '00000000-0000-0000-0000-000000000001'),
('Walk 10K Steps', 'Hit 10,000 steps in a single day.', 'easy', 'physical', 300, 'approved', '00000000-0000-0000-0000-000000000001'),
('Cold Shower', 'Take a fully cold shower. The full duration. No cheating.', 'easy', 'physical', 250, 'approved', '00000000-0000-0000-0000-000000000001'),
('Stretch for 15', 'Do a full 15-minute stretching session. Touch your toes.', 'easy', 'physical', 150, 'approved', '00000000-0000-0000-0000-000000000001'),
('Plank a Minute', 'Hold a plank for 60 straight seconds. No knees.', 'easy', 'physical', 100, 'approved', '00000000-0000-0000-0000-000000000001');

-- ============================================================================
-- MEDIUM QUESTS (500–2000 XP)
-- ============================================================================

insert into quests (title, description, difficulty, category, xp_reward, status, submitted_by) values

-- Mental
('Learn 50 Words', 'Learn 50 new words in a foreign language. Quiz yourself.', 'medium', 'mental', 1000, 'approved', '00000000-0000-0000-0000-000000000001'),
('Digital Detox Day', 'Go a full 24 hours without social media. All apps. All sites.', 'medium', 'mental', 1500, 'approved', '00000000-0000-0000-0000-000000000001'),
('Memorize a Poem', 'Memorize a poem of at least 16 lines. Recite it without notes.', 'medium', 'mental', 800, 'approved', '00000000-0000-0000-0000-000000000001'),

-- Creative
('Make a Short Film', 'Shoot, edit, and publish a 60-second video on any topic.', 'medium', 'creative', 1500, 'approved', '00000000-0000-0000-0000-000000000001'),
('Write a Short Story', 'Write a complete fiction story between 500 and 1500 words.', 'medium', 'creative', 1200, 'approved', '00000000-0000-0000-0000-000000000001'),
('Build Something', 'Build a physical object from scratch. Furniture, art, anything.', 'medium', 'creative', 1500, 'approved', '00000000-0000-0000-0000-000000000001'),

-- Adventure
('Day Trip', 'Take a day trip to a town you have never visited. Document it.', 'medium', 'adventure', 1500, 'approved', '00000000-0000-0000-0000-000000000001'),
('Try a New Cuisine', 'Eat at a restaurant of a cuisine you have never tried before.', 'medium', 'adventure', 600, 'approved', '00000000-0000-0000-0000-000000000001'),
('Solo Movie Date', 'Go to the cinema completely alone. Watch a film you would not normally pick.', 'medium', 'adventure', 500, 'approved', '00000000-0000-0000-0000-000000000001'),

-- Social
('Free Drink Mission', 'Convince a total stranger to buy you a drink. Their choice.', 'medium', 'social', 500, 'approved', '00000000-0000-0000-0000-000000000001'),
('Host a Dinner', 'Cook a multi-course meal and invite at least 3 people over to eat it.', 'medium', 'social', 1500, 'approved', '00000000-0000-0000-0000-000000000001'),
('Karaoke Night', 'Sing karaoke in front of a public crowd. Pick a song you cannot really sing.', 'medium', 'social', 1000, 'approved', '00000000-0000-0000-0000-000000000001'),

-- Physical
('5K Run', 'Run 5 kilometers without stopping. Time yourself.', 'medium', 'physical', 1000, 'approved', '00000000-0000-0000-0000-000000000001'),
('Try a New Sport', 'Learn the rules of a sport you have never played, then play a full game.', 'medium', 'physical', 1500, 'approved', '00000000-0000-0000-0000-000000000001'),
('Hike a Trail', 'Complete a hiking trail of at least 8km in length.', 'medium', 'physical', 1200, 'approved', '00000000-0000-0000-0000-000000000001'),
('Gym Skip-Day', 'Go to the gym and complete a full leg workout. We know you skip leg day.', 'medium', 'physical', 800, 'approved', '00000000-0000-0000-0000-000000000001');

-- ============================================================================
-- HARD QUESTS (2000–10000 XP)
-- ============================================================================

insert into quests (title, description, difficulty, category, xp_reward, status, submitted_by) values

-- Mental
('30-Day Habit', 'Pick a new daily habit and maintain it without missing a day for 30 days. Document daily.', 'hard', 'mental', 5000, 'approved', '00000000-0000-0000-0000-000000000001'),
('Read 5 Books', 'Read 5 full books in a single month. No audiobooks. No skimming.', 'hard', 'mental', 4000, 'approved', '00000000-0000-0000-0000-000000000001'),

-- Creative
('Ship a Project', 'Build and publicly launch a personal project. Website, app, zine, anything real.', 'hard', 'creative', 5000, 'approved', '00000000-0000-0000-0000-000000000001'),
('100 Days of Art', 'Make and post one piece of original art every day for 100 consecutive days.', 'hard', 'creative', 10000, 'approved', '00000000-0000-0000-0000-000000000001'),

-- Adventure
('Cheapest Flight', 'Book the cheapest flight to anywhere abroad. Stay at least 3 days. Survive.', 'hard', 'adventure', 8000, 'approved', '00000000-0000-0000-0000-000000000001'),
('Solo Camping', 'Camp alone in a tent for at least one full night somewhere remote.', 'hard', 'adventure', 4000, 'approved', '00000000-0000-0000-0000-000000000001'),
('Hitchhike Somewhere', 'Hitchhike to a destination at least 50km from where you started. Make it back.', 'hard', 'adventure', 6000, 'approved', '00000000-0000-0000-0000-000000000001'),

-- Social
('Public Speaking', 'Give a public talk to an audience of at least 20 strangers.', 'hard', 'social', 5000, 'approved', '00000000-0000-0000-0000-000000000001'),
('Throw an Event', 'Plan and host a public event that 25+ people show up to.', 'hard', 'social', 6000, 'approved', '00000000-0000-0000-0000-000000000001'),

-- Physical
('Half Marathon', 'Run a 21.1km half-marathon. Officially or unofficially. Time it.', 'hard', 'physical', 8000, 'approved', '00000000-0000-0000-0000-000000000001'),
('100 Pushups', 'Do 100 pushups in a single set without your knees touching the floor.', 'hard', 'physical', 3000, 'approved', '00000000-0000-0000-0000-000000000001'),
('Climb a Peak', 'Summit a mountain of at least 1500m elevation. Photo from the top.', 'hard', 'physical', 7000, 'approved', '00000000-0000-0000-0000-000000000001');

-- ============================================================================
-- DONE
-- ============================================================================
-- Verify with: select count(*), difficulty from quests group by difficulty;
