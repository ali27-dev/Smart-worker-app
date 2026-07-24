// Weights (must sum to 100)
const W_SKILL = 35;
const W_LOCATION = 25;
const W_EXPERIENCE = 20;
const W_JOB_TYPE = 10;
const W_SALARY = 7;
const W_RECENCY = 3;

export const MIN_SCORE_INCLUDE = 10;
export const TOP_N_DEFAULT = 10;
export const MAX_RESULTS = 50;

const EXP_LEVEL_RANGES = {
  entry: [0, 2],
  junior: [1, 4],
  mid: [3, 7],
  senior: [5, 99],
  any: [0, 99],
};

// ════════════════════════════════════════════════════════════
//  PUBLIC ENTRY POINTS
// ════════════════════════════════════════════════════════════

export function matchJobsForWorker(
  workerProfile,
  jobs,
  { topN = TOP_N_DEFAULT, minScore = MIN_SCORE_INCLUDE, explain = true } = {}
) {
  const n = Math.max(1, Math.min(topN, MAX_RESULTS));
  const active = jobs.filter((j) => j.status === "active");

  const scored = active
    .map((job) => scoreJob(workerProfile, job, { explain }))
    .filter((r) => r.matchScore >= minScore);

  scored.sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    return (b.job?.isFeatured ? 1 : 0) - (a.job?.isFeatured ? 1 : 0);
  });

  return scored.slice(0, n);
}

export function matchWorkersForJob(
  job,
  workerProfiles,
  { topN = TOP_N_DEFAULT, minScore = MIN_SCORE_INCLUDE, explain = true } = {}
) {
  const n = Math.max(1, Math.min(topN, MAX_RESULTS));

  const scored = workerProfiles
    .map((wp) => {
      const profile = wp.profile || wp;
      const result = scoreJob(profile, job, { explain, reverse: true });
      result.worker = { ...wp };
      delete result.worker.passwordHash;
      delete result.worker.profile;
      return result;
    })
    .filter((r) => r.matchScore >= minScore);

  scored.sort((a, b) => b.matchScore - a.matchScore);
  return scored.slice(0, n);
}

// ════════════════════════════════════════════════════════════
//  CORE SCORING ENGINE
// ════════════════════════════════════════════════════════════

function scoreJob(profile, job, { explain = true, reverse = false } = {}) {
  const breakdown = {};
  let reasons = [];

  const [skillScore, skillReasons] = scoreSkills(profile, job);
  breakdown.skills = round1(skillScore);
  reasons = reasons.concat(skillReasons);

  const [locScore, locReasons] = scoreLocation(profile, job);
  breakdown.location = round1(locScore);
  reasons = reasons.concat(locReasons);

  const [expScore, expReasons] = scoreExperience(profile, job);
  breakdown.experience = round1(expScore);
  reasons = reasons.concat(expReasons);

  const [typeScore, typeReasons] = scoreJobType(profile, job);
  breakdown.jobType = round1(typeScore);
  reasons = reasons.concat(typeReasons);

  const [salScore, salReasons] = scoreSalary(profile, job);
  breakdown.salary = round1(salScore);
  reasons = reasons.concat(salReasons);

  const [recScore, recReasons] = scoreRecency(job);
  breakdown.recency = round1(recScore);
  reasons = reasons.concat(recReasons);

  const total =
    (skillScore * W_SKILL) / 100 +
    (locScore * W_LOCATION) / 100 +
    (expScore * W_EXPERIENCE) / 100 +
    (typeScore * W_JOB_TYPE) / 100 +
    (salScore * W_SALARY) / 100 +
    (recScore * W_RECENCY) / 100;

  const final = round1(Math.min(100, Math.max(0, total)));

  const result = {
    job: reverse ? undefined : job,
    matchScore: final,
    matchGrade: grade(final),
  };

  if (explain) {
    result.matchBreakdown = breakdown;
    result.matchReasons = reasons;
    result.weightsUsed = {
      skills: `${W_SKILL}%`,
      location: `${W_LOCATION}%`,
      experience: `${W_EXPERIENCE}%`,
      jobType: `${W_JOB_TYPE}%`,
      salary: `${W_SALARY}%`,
      recency: `${W_RECENCY}%`,
    };
  }

  if (reverse) delete result.job;
  return result;
}

// ════════════════════════════════════════════════════════════
//  DIMENSION SCORERS — each returns [score 0-100, reasons[]]
// ════════════════════════════════════════════════════════════

function scoreSkills(profile, job) {
  const workerSkills = normaliseList(profile.skills);
  const jobSkills = normaliseList(job.skillsRequired);

  if (!jobSkills.length)
    return [60, ["No specific skills required — open to all."]];
  if (!workerSkills.length)
    return [
      0,
      ["No skills listed on your profile — add skills to improve matches."],
    ];

  let exact = 0,
    partial = 0;
  const matched = [],
    missing = [];

  for (const js of jobSkills) {
    const foundExact = workerSkills.some((ws) => ws === js);
    const foundPartial = workerSkills.some(
      (ws) => js.includes(ws) || ws.includes(js)
    );

    if (foundExact) {
      exact++;
      matched.push(js);
    } else if (foundPartial) {
      partial++;
      matched.push(`${js} (partial)`);
    } else missing.push(js);
  }

  const raw = (exact + 0.5 * partial) / jobSkills.length;
  const score = round1(raw * 100);

  const reasons = [];
  if (matched.length)
    reasons.push(`Matched skills: ${matched.slice(0, 5).join(", ")}.`);
  if (missing.length)
    reasons.push(`Skills to develop: ${missing.slice(0, 4).join(", ")}.`);
  if (exact === jobSkills.length) reasons.push("Perfect skill match! ⭐");

  return [score, reasons];
}

function scoreLocation(profile, job) {
  if (job.workMode === "remote" || job.isRemote) {
    return [80, ["Remote role — work from anywhere."]];
  }

  const workerCounty = (profile.county || "").toLowerCase().trim();
  const jobCounty = (job.county || "").toLowerCase().trim();
  const workerTown = (profile.town || "").toLowerCase().trim();
  const jobTown = (job.town || "").toLowerCase().trim();

  if (!workerCounty)
    return [
      50,
      ["Add your county on your profile for better location matching."],
    ];

  if (workerCounty === jobCounty) {
    if (workerTown && jobTown && workerTown === jobTown) {
      return [
        100,
        [`Same town: ${titleCase(job.town)}, ${titleCase(job.county)}.`],
      ];
    }
    return [85, [`Same county: ${titleCase(job.county)}.`]];
  }

  return [
    0,
    [
      `Location mismatch: you are in ${titleCase(workerCounty)}, job is in ${
        titleCase(jobCounty) || "unspecified"
      }.`,
    ],
  ];
}

function scoreExperience(profile, job) {
  const years = Number(profile.experienceYears || 0);
  const level = (job.experienceLevel || "any").toLowerCase();
  const [low, high] = EXP_LEVEL_RANGES[level] || [0, 99];

  if (level === "any") return [100, ["No specific experience level required."]];

  if (years >= low) {
    if (years > high + 2) {
      return [
        100,
        [
          `You have ${years} yrs experience — well qualified for this ${level}-level role.`,
        ],
      ];
    }
    return [
      100,
      [
        `Your ${years} yr(s) experience matches the ${level}-level requirement (${low}–${high} yrs).`,
      ],
    ];
  }

  const gap = low - years;
  const score = Math.max(0, 100 - gap * 20);
  return [
    round1(score),
    [
      `You have ${years} yr(s) experience; this role prefers ${low}+ yrs (${level} level).`,
    ],
  ];
}

function scoreJobType(profile, job) {
  const preferred = (profile.preferredJobType || "any").toLowerCase();
  const jobType = (job.jobType || "full-time").toLowerCase();

  if (preferred === "any") return [100, ["Open to any job type."]];
  if (preferred === jobType)
    return [100, [`Job type (${jobType}) matches your preference.`]];

  const compatible = new Set([
    "part-time|freelance",
    "freelance|part-time",
    "contract|freelance",
    "freelance|contract",
  ]);
  if (compatible.has(`${preferred}|${jobType}`)) {
    return [
      60,
      [
        `Your preference (${preferred}) is compatible with this ${jobType} role.`,
      ],
    ];
  }

  return [20, [`You prefer ${preferred} work; this role is ${jobType}.`]];
}

function scoreSalary(profile, job) {
  const expected = profile.expectedSalary;
  const salMin = job.salaryMin;
  const salMax = job.salaryMax;
  const negotiable = job.salaryNegotiable;
  const currency = job.currency || "USD";

  if (!expected)
    return [70, ["Add your expected salary for better salary matching."]];
  if (!salMin && !salMax) {
    if (negotiable)
      return [70, ["Salary is negotiable — discuss with employer."]];
    return [70, ["Salary not specified; enquire during application."]];
  }

  const exp = Number(expected);
  const effMax = Number(salMax || salMin);
  const effMin = Number(salMin || salMax);

  if (exp <= effMax) {
    return [
      100,
      [
        `Your salary expectation (${currency} ${fmt(
          exp
        )}) fits within the offered range (${currency} ${fmt(effMin)}–${fmt(
          effMax
        )}).`,
      ],
    ];
  }

  const overshoot = (exp - effMax) / effMax;
  if (overshoot <= 0.1) {
    return [
      70,
      [
        `Your expectation (${currency} ${fmt(
          exp
        )}) is slightly above the maximum (${currency} ${fmt(
          effMax
        )}). May be negotiable.`,
      ],
    ];
  }
  if (overshoot <= 0.25) {
    return [
      40,
      [
        `Your expectation (${currency} ${fmt(
          exp
        )}) exceeds the offered range by ~${Math.round(overshoot * 100)}%.`,
      ],
    ];
  }
  return [
    10,
    [
      `Large salary gap: you expect ${currency} ${fmt(
        exp
      )} but max offered is ${currency} ${fmt(effMax)}.`,
    ],
  ];
}

function scoreRecency(job) {
  const created = job.createdAt || job.publishedAt;
  if (!created) return [50, []];

  const dt = new Date(created);
  if (isNaN(dt.getTime())) return [50, []];

  const ageDays = Math.floor((Date.now() - dt.getTime()) / 86400000);

  if (ageDays <= 3) return [100, ["Posted in the last 3 days — apply soon!"]];
  if (ageDays <= 7) return [75, ["Posted this week."]];
  if (ageDays <= 14) return [50, ["Posted within 2 weeks."]];
  if (ageDays <= 30) return [25, ["Posted over 2 weeks ago."]];
  return [10, ["Older listing — check if still open."]];
}

// ════════════════════════════════════════════════════════════
//  GRADE & HELPERS
// ════════════════════════════════════════════════════════════

function grade(score) {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 70) return "B+";
  if (score >= 60) return "B";
  if (score >= 50) return "C";
  if (score >= 35) return "D";
  return "F";
}

function normaliseList(items) {
  if (!items) return [];
  if (typeof items === "string") {
    try {
      items = JSON.parse(items);
    } catch {
      items = items.split(",").map((s) => s.trim());
    }
  }
  return items.filter(Boolean).map((s) => String(s).toLowerCase().trim());
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

function titleCase(s = "") {
  return s.replace(
    /\w\S*/g,
    (t) => t[0].toUpperCase() + t.slice(1).toLowerCase()
  );
}

function fmt(n) {
  return Number(n).toLocaleString();
}

// ════════════════════════════════════════════════════════════
//  EXPLAIN-ONLY HELPER
// ════════════════════════════════════════════════════════════

export function explainMatch(workerProfile, job) {
  const result = scoreJob(workerProfile, job, { explain: true });
  const bd = result.matchBreakdown || {};

  const strengths = [];
  const weaknesses = [];

  for (const [dim, score] of Object.entries(bd)) {
    const label = dim
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (c) => c.toUpperCase());
    if (score >= 75) strengths.push(`${label} (${Math.round(score)}/100)`);
    else if (score < 40) weaknesses.push(`${label} (${Math.round(score)}/100)`);
  }

  return {
    jobId: job._id,
    jobTitle: job.title,
    matchScore: result.matchScore,
    matchGrade: result.matchGrade,
    breakdown: bd,
    reasons: result.matchReasons || [],
    strengths,
    weaknesses,
    weights: result.weightsUsed || {},
    verdict:
      result.matchScore >= 75
        ? "Strong match — apply with confidence!"
        : result.matchScore >= 50
        ? "Decent match — worth considering."
        : "Partial match — review requirements carefully.",
  };
}

// ════════════════════════════════════════════════════════════
//  SINGLE-SCORE HELPER (used by applicationController.js)
// ════════════════════════════════════════════════════════════

export function scoreJobForApplication(profile, job) {
  const result = scoreJob(profile, job, { explain: false });
  return result.matchScore;
}
