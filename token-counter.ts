import { countTokens } from "@anthropic-ai/tokenizer";
import { encode as encodeMacro } from "../src/pap.ts" with { type: 'macro' };
import { mergeHelp } from "../src/help.ts" with { type: 'macro' };
import { encode } from "../src/pap.ts";

const papHelp = encodeMacro(mergeHelp({
  usage: "token-counter [options] text...",
  command_desc: "Calculate token counts for provided text",
  flag: ["--ascii"],
  desc: ["Display formatted output"]
}));

export function help(decoder?: (pap: string) => void) {
  if (decoder) decoder(papHelp);
  else process.stdout.write(papHelp + '\n');
}

export async function run(args: string[], decoder?: (pap: string) => void) {
  const isHumanHelp = args.includes('--h') || args.includes('--ha') || args.includes('--ah') || args.includes('-hasci') || args.includes('-hascii') || args.includes('--hasci') || args.includes('--hascii');

  if (args.includes('--help') || args.includes('-h') || isHumanHelp) {
    if (isHumanHelp && !decoder) {
      const { mark0ToAscii } = await import('../.internal/pakakas-konsep/markzero-ascii.ts');
      help(mark0ToAscii);
    } else {
      help(decoder);
    }
    return;
  }

  const flags = {
    ascii: args.includes('--ascii') || args.includes('--a') || isHumanHelp,
  };

  const inputs = args.filter(arg => !arg.startsWith("-"));
  if (inputs.length === 0) {
    // Read from stdin if no positional args
    let content = "";
    for await (const chunk of Bun.stdin) {
      content += new TextDecoder().decode(chunk);
    }
    if (content) inputs.push(content);
    else {
        help();
        return;
    }
  }

  const results: any[] = [];
  const needsStructure = inputs.length > 1;
  const useStdout = !flags.ascii && !decoder && !needsStructure;

  for (const text of inputs) {
    const tokens = countTokens(text);
    if (useStdout) {
      process.stdout.write(`${tokens}\n`);
    } else {
      results.push({
        text: text.length > 50 ? text.slice(0, 47) + "..." : text,
        chars: text.length,
        tokens: tokens
      });
    }
  }

  if (results.length > 0) {
    const papData = encode([results]);
    if (flags.ascii && decoder) {
      decoder(papData);
    } else if (flags.ascii) {
      console.table(results);
    } else {
      process.stdout.write(papData + '\n');
    }
  }
}

if (import.meta.main) {
  run(process.argv.slice(2));
}
