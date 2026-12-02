/**
 * Seed script — populates Rahul's site with starter lessons.
 * Run: bun scripts/seed.ts
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const posts = [
  {
    title: "The First Draft Is a Crime Scene — Investigate It",
    slug: "first-draft-crime-scene",
    excerpt:
      "Everyone treats a first draft like a finished film. It isn't. It's evidence. Here is how I read my own scripts like a detective looking for what actually happened.",
    category: "Scriptwriting",
    tier: "free",
    readMinutes: 6,
    content: `Here's a secret nobody on a set will tell you out loud: the first draft of your script is not a movie. It is a crime scene.

Something happened in those pages — something you intended — but the evidence is messy. Continuity errors of emotion. Motives that don't hold up under questioning. A scene that "felt right" at 2 AM and reads like a hostage situation in daylight.

**Treat your draft like an investigator, not an author.**

## Step 1: Read it once without a pen

I mean it. No editing on the first pass. You are a detective walking the scene — you don't rearrange the furniture, you take photos. Note only where your attention drifted. Drift is blood on the carpet. Wherever the reader's mind wanders, something is wrong one page earlier than you think.

## Step 2: Interrogate every scene with three questions

1. What does this scene *change*? If the answer is "nothing", the scene is a suspect.
2. Who wants what, and what happens if they don't get it?
3. Could this be a shot instead of a scene? Film is a visual language — if a look can replace a paragraph, the look wins.

## Step 3: Follow the motive

Characters lie in dialogue the way people do in life. If a line sounds like it is explaining the plot, it is lying. Cut toward behaviour. What a character *does* under pressure is the truth of your story.

## The one rule I never break

Every draft gets a "chain of custody" note — one page where I write, in plain language, what the story is about. If draft five can't be summarised the way draft one could, the investigation went off track.

Rewriting isn't punishment. It's the actual writing. The first draft just gives you something to investigate.`,
  },
  {
    title: "How to Run a Set When Everyone Is Older Than You",
    slug: "running-a-set-young",
    excerpt:
      "At sixteen, I've stood on sets where the average crew age was triple mine. Respect on a film set isn't given by age — it's earned by preparation. Here's the system I use.",
    category: "Directing",
    tier: "free",
    readMinutes: 7,
    content: `I was sixteen the first time I called a take with forty people listening. My voice cracked. Nobody laughed — because by then, they had already seen the call sheet I'd built.

Here is what I know about being the youngest person on set: **age is a currency on a film set, but preparation is a stronger one.**

## The Preparation Ledger

Before every shoot day I keep a single-page ledger with four columns:

- **Decision** — every choice that needs to be made tomorrow
- **Owner** — the one person responsible for it
- **Time** — when it must be decided by
- **Fallback** — what we do if it fails

When someone twice my age comes to me with a problem, I already know the fallback. That is where respect comes from. Not from volume, not from the chair, not from the title.

## Speak in the crew's language

Assistant directors don't say "I feel like the lighting could be moodier". They say "we're losing 10 minutes of golden hour, I need a decision in 3". Numbers, names, deadlines. Precision is the great equaliser — a precise sixteen-year-old outranks a vague forty-year-old every single time.

## The two sentences that build a loyal crew

After every setup: *"That's exactly what I wanted."* And when it isn't: *"That's on me, here's what we change."*

Credit flows down. Responsibility flows up. Run a set like that for one week and nobody will bring up your age again.

## On authority

Authority on set is not the ability to make people do things. It is the ability to make people *want* the film to be good. You get that by being the person who has read the script the most times, who knows where every fire exit is, and who thanks the art department by name.`,
  },
  {
    title: "Shot Lists Are Love Letters to Your Future Self",
    slug: "shot-lists-love-letters",
    excerpt:
      "A shot list isn't paperwork — it's the message you send to the exhausted version of yourself on shoot day. My format, my mistakes, and the 3-line rule that saved a whole schedule.",
    category: "Production",
    tier: "free",
    readMinutes: 5,
    content: `On shoot day you will be exhausted, rushed, and flattered by a hundred small emergencies. The shot list is the letter you wrote to that future version of yourself — from a calmer, smarter version who had time to think.

## My format (stolen and refined over three short films)

Each shot gets one row, five cells:

**SHOT | SIZE | MOVEMENT | PURPOSE | TIME**

The cell everyone skips is PURPOSE. I used to skip it too. Then on my second shoot we lost an hour setting up a beautiful dolly move that — when I watched playback — told the audience nothing. Now every shot must answer: *what does the viewer learn or feel from this?* If the cell stays empty, the shot doesn't get made.

## The 3-line rule

For every scene, I force myself to write the scene's intent in three lines or fewer at the top of the page. If a shot doesn't serve one of those three lines, it's cut. This one rule compressed my last schedule by half a day.

## Mistakes I've made so you don't have to

- Listing 40 shots for a scene that has 4 minutes of light. Dream in setups, shoot in compromises.
- Never putting the *edit* in the list. I now sketch the cut next to the shots — where do I need matching eyelines, where does the eye rest?
- Forgetting "safety coverage". Always one wide master. Always. The edit room has saved my life with that master more times than I can count.

A shot list is not a cage. On the day, you chase the magic when it appears. But you can only afford spontaneity when the ground under you is planned.`,
  },
  {
    title: "The Silence Before 'Action': Pacing a Scene Nobody Teaches",
    slug: "silence-before-action",
    excerpt:
      "Premium deep-dive: the beat-level craft of timing a scene — where to hold, when to cut early, and how the space between lines does more work than the lines themselves.",
    category: "Directing",
    tier: "premium",
    readMinutes: 12,
    content: `This is a members-only deep dive from The Cutting Room.

Most young directors pace a scene by the dialogue. The professionals pace it by the silences. In this lesson I break down, beat by beat, how the space *around* a line carries the emotion:

- The **held frame** after a revelation — why 1.5 seconds of nothing makes an audience lean in
- **Cutting early** as a tool of trust: letting the viewer's imagination finish the reaction
- The pre-action pause: how the breath before "action" in performance becomes the breath before a decision in story
- A full beat-map of a two-person confrontation scene, with the timing marks I actually use on set

Includes my beat-mapping worksheet, the same one I use when prepping scenes as an assistant director.`,
  },
  {
    title: "Reading a Budget Sheet Like a Director, Not an Accountant",
    slug: "reading-budget-sheets",
    excerpt:
      "Premium deep-dive: what a major short-film budget actually buys, the four line-items young filmmakers always misjudge, and how to protect your creative vision with numbers.",
    category: "Production",
    tier: "premium",
    readMinutes: 15,
    content: `This is a members-only deep dive from The Cutting Room.

A budget sheet is the most honest script note you will ever receive. In this lesson:

- The anatomy of a production budget, section by section — above-the-line, below-the-line, post, and contingency
- The four line-items young filmmakers consistently misjudge (and the ratios I use instead)
- How to read a budget to find out what the producer *actually* cares about
- Creative negotiation: trading schedule for coverage, and money for time, without losing the film

I walk through how a large-scale short film's budget gets planned from the assistant director's chair — anonymised, but real numbers, real trade-offs.`,
  },
];

async function main() {
  const count = await db.post.count();
  if (count > 0) {
    console.log(`Seed skipped — ${count} posts already exist.`);
    return;
  }
  for (const p of posts) {
    await db.post.create({ data: p });
  }
  console.log(`Seeded ${posts.length} posts.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
