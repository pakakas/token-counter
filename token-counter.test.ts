import { $ } from "bun";
import { expect, test, describe } from "bun:test";
import { decode } from "../src/pap";

describe("token-counter tool", () => {
  test("should count tokens for raw text", async () => {
    const { stdout } = await $`bun token-counter/token-counter.ts "hello world"`.quiet();
    expect(stdout.toString().trim()).toBe("2");
  });

  test("should upgrade to MarkZero for structured output", async () => {
    const { stdout } = await $`bun token-counter/token-counter.ts "hello world" "foo bar"`.quiet();
    const results = decode(stdout.toString().trim())[0];
    expect(results.length).toBe(2);
    expect(results[0].tokens).toBe("2");
  });

  test("token-counter tool > help payload structure", async () => {
    const { stdout } = await $`bun token-counter/token-counter.ts -h`.quiet();
    const blocks = decode(stdout.toString().trim());
    expect(blocks.length).toBe(5);
    const helpMap = blocks[4];
    expect(helpMap.usage).toEqual(blocks[3]);
  });
});
