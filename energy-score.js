/** 身體能量指數 — 症狀紀錄計算與首頁同步 */

export const ACTIVITY_ABILITY_OPTIONS = {
  80: { label: "活動佳", desc: "可完成大部分日常活動" },
  60: { label: "尚可", desc: "可完成部分日常活動" },
  40: { label: "普通", desc: "僅能做簡單活動" },
  20: { label: "需休息", desc: "大部分時間需要休息" },
};

export const ENERGY_STATUS_DISPLAY = {
  full: {
    status: "full",
    headIcon: "💛",
    title: "💛 能量充足",
    desc: ["今天狀態不錯，", "維持規律活動與生活步調。"],
    decor: ["☀️", "✨"],
    className: "oc-stable-card--full",
  },
  balance: {
    status: "balance",
    headIcon: "🌼",
    title: "🌼 調整節奏",
    desc: ["適時調整步調，", "善用能量保存技巧。"],
    decor: ["🌼", "🍃"],
    className: "oc-stable-card--balance",
  },
  support: {
    status: "support",
    headIcon: "🍃",
    title: "🍃 需要更多支持",
    desc: ["請優先安排重要活動，", "必要時與醫療團隊討論。"],
    decor: ["🍃", "✨"],
    className: "oc-stable-card--support",
  },
};

export function parseActivityAbility(value) {
  const n = parseInt(value, 10);
  if (Object.prototype.hasOwnProperty.call(ACTIVITY_ABILITY_OPTIONS, n)) {
    return n;
  }
  // 舊版 energyLevel 對照
  if (n === 10) return 20;
  if (n === 30) return 40;
  if (n === 50) return 40;
  if (n === 80) return 80;
  return null;
}

export function getActivityAbilityDesc(value) {
  const ability = parseActivityAbility(value);
  if (!ability) return "";
  return ACTIVITY_ABILITY_OPTIONS[ability].desc;
}

export function getSleepPenalty(sleep) {
  if (sleep === "睡不好") return 3;
  return 0;
}

export function getAppetitePenalty(appetite) {
  if (appetite === "吃不下") return 3;
  return 0;
}

export function getMoodPenalty(mood) {
  switch (mood) {
    case "有點低落":
      return 2;
    case "焦慮不安":
      return 3;
    case "很難受":
      return 5;
    default:
      return 0;
  }
}

export function getPainPenalty(painScore) {
  const pain = Number(painScore);
  if (!Number.isFinite(pain)) return 0;
  if (pain <= 2) return 0;
  if (pain <= 4) return 1;
  if (pain <= 6) return 2;
  if (pain <= 8) return 3;
  return 5;
}

export function getTemperaturePenalty(temperature) {
  const temp = Number(temperature);
  if (!Number.isFinite(temp)) return 0;
  if (temp >= 38) return 5;
  if (temp >= 37.5) return 3;
  return 0;
}

export function getEnergyStatus(energyPercent) {
  const energy = Number(energyPercent);
  if (!Number.isFinite(energy)) return "balance";
  if (energy >= 80) return "full";
  if (energy >= 50) return "balance";
  return "support";
}

export function calculateEnergy(input = {}) {
  const activityAbility = parseActivityAbility(
    input.activityAbility ?? input.energyLevel
  );
  if (!activityAbility) {
    return {
      energyPercent: null,
      energyStatus: "balance",
      activityAbility: null,
    };
  }

  const sleepPenalty = getSleepPenalty(input.sleep);
  const appetitePenalty = getAppetitePenalty(input.appetite);
  const moodPenalty = getMoodPenalty(input.mood);
  const painPenalty = getPainPenalty(input.painScore ?? input.pain);
  const temperaturePenalty = getTemperaturePenalty(input.temperature);

  let energyPercent =
    activityAbility -
    sleepPenalty -
    appetitePenalty -
    moodPenalty -
    painPenalty -
    temperaturePenalty;

  energyPercent = Math.max(5, Math.min(100, Math.round(energyPercent)));
  const energyStatus = getEnergyStatus(energyPercent);

  return { energyPercent, energyStatus, activityAbility };
}

/** 優先使用已儲存的 energyPercent；舊資料則重算 */
export function resolveEnergyFromRecord(data) {
  if (!data) return null;

  if (data.energyPercent != null && Number.isFinite(Number(data.energyPercent))) {
    const energyPercent = Math.round(Number(data.energyPercent));
    const energyStatus =
      data.energyStatus && ENERGY_STATUS_DISPLAY[data.energyStatus]
        ? data.energyStatus
        : getEnergyStatus(energyPercent);
    return {
      energyPercent,
      energyStatus,
      activityAbility: parseActivityAbility(
        data.activityAbility ?? data.energyLevel
      ),
    };
  }

  const calculated = calculateEnergy(data);
  if (calculated.energyPercent == null) return null;
  return calculated;
}

export function getEnergyStatusDisplay(energyStatus, statusLoading = false) {
  if (statusLoading) {
    return {
      ...ENERGY_STATUS_DISPLAY.balance,
      title: "…",
      desc: ["…"],
    };
  }
  return ENERGY_STATUS_DISPLAY[energyStatus] ?? ENERGY_STATUS_DISPLAY.balance;
}

export function getSleepMetricDisplay(sleep) {
  if (!sleep || sleep === "—") {
    return { value: "—", state: "—" };
  }
  const stateMap = {
    睡得很好: "良好",
    普通: "普通",
    睡不好: "需改善",
  };
  return { value: sleep, state: stateMap[sleep] ?? "—" };
}
