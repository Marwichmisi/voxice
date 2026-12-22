import { getVolumeCoreStatus } from "@voxice/volume-core";
import { describe, expect, it } from "vitest";

describe("@voxice/volume-core (seam headless)", () => {
  it("s'exécute en Node sans DOM ni Electron et retourne son identité headless", () => {
    expect("window" in globalThis).toBe(false);
    expect("document" in globalThis).toBe(false);
    expect(process.versions.electron).toBeUndefined();

    expect(getVolumeCoreStatus()).toEqual({
      name: "@voxice/volume-core",
      environment: "headless",
    });
  });
});
