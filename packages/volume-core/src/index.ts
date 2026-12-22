export interface VolumeCoreStatus {
  readonly name: "@voxice/volume-core";
  readonly environment: "headless";
}

export function getVolumeCoreStatus(): VolumeCoreStatus {
  return {
    name: "@voxice/volume-core",
    environment: "headless",
  };
}
