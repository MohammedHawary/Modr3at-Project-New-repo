// Fitness scoring formulas

export function pushUpsPercent(count: number): number {
  if (count >= 47) return 100;
  if (count >= 43) return 90;
  if (count >= 39) return 80;
  if (count >= 35) return 70;
  if (count >= 31) return 60;
  if (count >= 27) return 50;
  if (count >= 23) return 40;
  if (count >= 19) return 30;
  if (count >= 15) return 20;
  if (count >= 11) return 10;
  return 0;
}

export function sitUpsPercent(count: number): number {
  if (count >= 70) return 100;
  if (count >= 65) return 90;
  if (count >= 60) return 80;
  if (count >= 55) return 70;
  if (count >= 50) return 60;
  if (count >= 45) return 50;
  if (count >= 40) return 40;
  if (count >= 35) return 30;
  if (count >= 30) return 20;
  if (count >= 25) return 10;
  return 0;
}

export function pullUpsPercent(count: number): number {
  if (count >= 15) return 100;
  if (count === 14) return 90;
  if (count === 13) return 80;
  if (count === 12) return 70;
  if (count === 11) return 60;
  if (count === 10) return 50;
  if (count === 9) return 40;
  if (count === 8) return 30;
  if (count === 7) return 20;
  if (count === 6) return 10;
  return 0;
}

export function modifiedPushUpsPercent(count: number): number {
  if (count >= 41) return 100;
  if (count >= 37) return 90;
  if (count >= 33) return 80;
  if (count >= 29) return 70;
  if (count >= 25) return 60;
  if (count >= 21) return 50;
  if (count >= 17) return 40;
  if (count >= 13) return 30;
  if (count >= 9) return 20;
  if (count >= 5) return 10;
  return 0;
}

/** Cross-country 3km run. Input is total seconds. */
export function runPercent(totalSeconds: number): number {
  // Convert seconds to decimal minutes (e.g. 12:20 = 12.33)
  const minutes = totalSeconds / 60;
  if (minutes <= 12.33) return 100;
  if (minutes <= 12.67) return 90;
  if (minutes <= 13.00) return 80;
  if (minutes <= 13.33) return 70;
  if (minutes <= 13.67) return 60;
  if (minutes <= 14.00) return 50;
  if (minutes <= 14.33) return 40;
  if (minutes <= 14.67) return 30;
  if (minutes <= 15.00) return 20;
  if (minutes <= 15.33) return 10;
  return 0;
}

/** Overall percent: run is included only when a valid time was entered. */
export function overallPercent(
  pushUps: number,
  sitUps: number,
  pullUps: number,
  modifiedPush: number,
  runTimeSec?: number | null,
): number {
  const pPush = pushUpsPercent(pushUps);
  const pSit = sitUpsPercent(sitUps);
  const pPull = pullUpsPercent(pullUps);
  const pMod = modifiedPushUpsPercent(modifiedPush);

  const otherAvg = (pPush + pSit + pPull + pMod) / 4;
  if (!runTimeSec) return Math.round(otherAvg);

  const pRun = runPercent(runTimeSec);
  return Math.round(0.5 * pRun + 0.5 * otherAvg);
}

/** Level based on overall percent */
export function fitnessLevel(overall: number): "أ" | "ب" | "ج" {
  if (overall >= 70) return "أ";
  if (overall >= 50) return "ب";
  return "ج";
}

/** Compute all percents from raw values */
export function computeAllPercents(
  pushUps: number,
  sitUps: number,
  pullUps: number,
  modifiedPush: number,
  runTimeSec?: number | null,
) {
  const pPush = pushUpsPercent(pushUps);
  const pSit = sitUpsPercent(sitUps);
  const pPull = pullUpsPercent(pullUps);
  const pMod = modifiedPushUpsPercent(modifiedPush);
  const pRun = runTimeSec ? runPercent(runTimeSec) : undefined;
  const exercisesAverage = (pPush + pSit + pPull + pMod) / 4;
  const overall = pRun === undefined
    ? Math.round(exercisesAverage)
    : Math.round(0.5 * pRun + 0.5 * exercisesAverage);

  return {
    pushUpsPercent: pPush,
    sitUpsPercent: pSit,
    pullUpsPercent: pPull,
    modifiedPushUpsPercent: pMod,
    runPercent: pRun,
    overallPercent: overall,
  };
}
