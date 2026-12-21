// Advarsel, når samtalen er blevet stor (jeres go 21. december 2026, docs/prompt-token-advarsel.md). Kører som hook ved
// PostToolUse og UserPromptSubmit (.claude/settings.json) og skriver én besked til modellen pr. grænse pr. session.
// Falder størrelsen under en grænse igen (samtalen er pakket sammen), må den advare igen.
// Den må aldrig forstyrre arbejdet: Ved enhver fejl skriver den intet, og den slutter altid med kode 0.
import { openSync, readSync, fstatSync, closeSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const GRÆNSER = [
  [200000, 'Orkestrator: Forbered skiftet nu (prompten til den næste). Arbejdssession: Fortsæt som normalt.'],
  [250000, 'Orkestrator: Skift til en ny session i denne tur. Arbejdssession: Gør delopgaven færdig, push, og fortsæt så i en ny session. Skift ikke midt i en delopgave.'],
  [350000, 'Arbejdssession: Stop ved det første sted, hvor arbejdet kan pushes, skriv status i sporets fil, og fortsæt i en ny session. Orkestrator: Skift i denne tur.'],
];
const HALER = [256 * 1024, 4 * 1024 * 1024]; // så meget af logfilens slutning læses (det lange kun, hvis det korte ikke er nok)

// Samtalens størrelse: den sidste usage fra hovedsamtalen i loggen (ikke hjælpeagenternes), eller null
function størrelse(sti) {
  const fil = openSync(sti, 'r');
  try {
    const { size } = fstatSync(fil);
    for (const hale of HALER) {
      const antal = Math.min(size, hale);
      const buffer = Buffer.alloc(antal);
      readSync(fil, buffer, 0, antal, size - antal);
      const linjer = buffer.toString('utf8').split('\n');
      for (let i = linjer.length - 1; i >= 0; i--) {
        if (!linjer[i].includes('"usage"')) continue;
        let l;
        try { l = JSON.parse(linjer[i]); } catch { continue; } // (en halv linje i kanten)
        const u = l?.message?.usage;
        if (l?.isSidechain || l?.type !== 'assistant' || !u) continue;
        const sum = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
        if (sum > 0) return sum; // (en fejlbesked i loggen har 0)
      }
      if (antal === size) return null;
    }
    return null;
  } finally {
    closeSync(fil);
  }
}

try {
  const ind = JSON.parse(readFileSync(0, 'utf8'));
  const id = String(ind.session_id ?? '').replace(/[^\w-]/g, '');
  // agent_id: hook'et kører i en hjælpeagent, som ikke skal bruge beskeden
  const nu = id && ind.transcript_path && !ind.agent_id ? størrelse(ind.transcript_path) : null;
  if (nu) {
    let besked = null;
    for (const [grænse, tekst] of GRÆNSER) {
      const mærke = join(tmpdir(), `token-advarsel-${id}-${grænse}`);
      if (nu < grænse) rmSync(mærke, { force: true });
      else {
        // 'wx' fejler, hvis mærket findes: Så giver to hooks på samme tid kun én besked
        try { writeFileSync(mærke, '', { flag: 'wx' }); besked = tekst; } catch { /* advaret før */ }
      }
    }
    if (besked) {
      process.stdout.write(JSON.stringify({
        hookSpecificOutput: {
          hookEventName: ind.hook_event_name,
          additionalContext: `Samtalen er nu på ca. ${Math.round(nu / 1000)}.000 tokens. ${besked} (Reglerne: "Tokens" i CLAUDE.md og docs/prompt-orkestrator.md afsnit 6.)`,
        },
      }));
    }
  }
} catch { /* skriv intet */ }
