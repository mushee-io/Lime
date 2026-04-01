const samples = [
  'Will Tesla ship humanoid robots at scale in 2026?',
  'Will OpenAI launch GPT-6 in 2026?',
  'Will Solana reach 1 million daily active wallets by December 31, 2026?',
  'Will Rain exceed $100 million in cumulative prediction market volume by Q4 2026?',
  'Will the UK cut interest rates before September 2026?'
];

const marketInput = document.getElementById('marketInput');
const analyzeBtn = document.getElementById('analyzeBtn');
const sampleBtn = document.getElementById('sampleBtn');
const qualityScore = document.getElementById('qualityScore');
const launchVerdict = document.getElementById('launchVerdict');
const flagsList = document.getElementById('flagsList');
const rewriteText = document.getElementById('rewriteText');
const jsonOutput = document.getElementById('jsonOutput');
const dupBar = document.getElementById('dupBar');
const ambBar = document.getElementById('ambBar');
const resBar = document.getElementById('resBar');
const dupCount = document.getElementById('dupCount');

let sampleIndex = 0;

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function analyzeMarket(input) {
  const text = input.trim();
  const lower = text.toLowerCase();
  const flags = [];
  let duplicateRisk = 0.18;
  let ambiguityRisk = 0.22;
  let resolutionRisk = 0.2;
  let nearbyDuplicates = 0;

  const ambiguousTerms = ['at scale', 'soon', 'major', 'significant', 'widely', 'officially', 'adopted', 'massive', 'large'];
  const vagueTime = ['this year', 'next year', 'later', 'eventually', 'soon'];
  const riskyTopics = ['election', 'approval', 'partnership', 'launch', 'release', 'rate cut'];
  const duplicateMagnets = ['tesla', 'openai', 'solana', 'rain', 'uk'];

  ambiguousTerms.forEach(term => {
    if (lower.includes(term)) {
      ambiguityRisk += 0.19;
      resolutionRisk += 0.1;
      flags.push(`Ambiguous phrase detected: "${term}"`);
    }
  });

  vagueTime.forEach(term => {
    if (lower.includes(term)) {
      ambiguityRisk += 0.12;
      resolutionRisk += 0.08;
      flags.push(`Time window is vague: "${term}"`);
    }
  });

  riskyTopics.forEach(term => {
    if (lower.includes(term)) {
      resolutionRisk += 0.12;
      flags.push(`Resolution may depend on contested external interpretation: "${term}"`);
    }
  });

  duplicateMagnets.forEach(term => {
    if (lower.includes(term)) {
      duplicateRisk += 0.14;
      nearbyDuplicates += 1;
    }
  });

  if (!/\b(20\d{2}|q[1-4]|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|by\s)/i.test(text)) {
    ambiguityRisk += 0.18;
    flags.push('No precise deadline or resolution date found');
  }

  if (!/\b(will|does|is|are|can|has|have)\b/i.test(text)) {
    ambiguityRisk += 0.08;
    flags.push('Market format may be weak for binary resolution');
  }

  if (text.length < 30) {
    ambiguityRisk += 0.12;
    flags.push('Question is too short and may hide missing resolution details');
  }

  duplicateRisk = clamp(duplicateRisk, 0.05, 0.95);
  ambiguityRisk = clamp(ambiguityRisk, 0.05, 0.95);
  resolutionRisk = clamp(resolutionRisk, 0.05, 0.95);

  const rawScore = 100 - Math.round((duplicateRisk * 24) + (ambiguityRisk * 42) + (resolutionRisk * 34));
  const score = clamp(rawScore, 31, 97);

  let verdict = 'approve';
  if (score < 84 || ambiguityRisk > 0.44 || resolutionRisk > 0.52) verdict = 'revise';
  if (score < 58 || ambiguityRisk > 0.72 || resolutionRisk > 0.74) verdict = 'block';

  let rewrite = text;
  rewrite = rewrite
    .replace(/at scale/gi, 'deliver at least 500 units to paying customers')
    .replace(/soon/gi, 'by the specified deadline')
    .replace(/officially/gi, 'through a public filing or formal company announcement')
    .replace(/launch/gi, 'publicly release to users')
    .replace(/GPT-6/gi, 'a model publicly branded as GPT-6')
    .replace(/interest rates/gi, 'the Bank of England base rate');

  if (!/\b20\d{2}\b/.test(rewrite) && !/\bQ[1-4]\b/i.test(rewrite)) {
    rewrite += ' by 31 Dec 2026';
  }

  if (rewrite === text) {
    rewrite = `${text.replace(/\?*$/, '')} by a clearly defined public metric and resolution source?`;
  }

  if (flags.length === 0) {
    flags.push('No major ambiguity flags detected');
    flags.push('Market appears structurally compatible with binary resolution');
  }

  return {
    score,
    verdict,
    safe_launch: verdict === 'approve',
    duplicate_risk: Number(duplicateRisk.toFixed(2)),
    ambiguity_risk: Number(ambiguityRisk.toFixed(2)),
    resolution_risk: Number(resolutionRisk.toFixed(2)),
    nearby_duplicates: nearbyDuplicates,
    rewrite,
    flags,
    market: text,
    mode: 'prelaunch',
    routing: verdict === 'approve' ? 'launch' : verdict === 'revise' ? 'editor_queue' : 'block_queue'
  };
}

function renderAnalysis(result) {
  if (!qualityScore || !launchVerdict || !flagsList || !rewriteText || !jsonOutput || !dupBar || !ambBar || !resBar) return;

  qualityScore.textContent = result.score;
  launchVerdict.textContent = result.verdict;
  dupBar.style.width = `${result.duplicate_risk * 100}%`;
  ambBar.style.width = `${result.ambiguity_risk * 100}%`;
  resBar.style.width = `${result.resolution_risk * 100}%`;
  if (dupCount) dupCount.textContent = result.nearby_duplicates;

  flagsList.innerHTML = '';
  result.flags.forEach(flag => {
    const li = document.createElement('li');
    li.textContent = flag;
    flagsList.appendChild(li);
  });

  rewriteText.textContent = result.rewrite;
  jsonOutput.textContent = JSON.stringify(result, null, 2);
}

if (analyzeBtn && marketInput) {
  analyzeBtn.addEventListener('click', () => {
    const original = analyzeBtn.textContent;
    analyzeBtn.textContent = 'Analyzing...';
    setTimeout(() => {
      renderAnalysis(analyzeMarket(marketInput.value));
      analyzeBtn.textContent = original.includes('Run') ? 'Run analysis' : 'Analyze market';
    }, 280);
  });
}

if (sampleBtn && marketInput) {
  sampleBtn.addEventListener('click', () => {
    sampleIndex = (sampleIndex + 1) % samples.length;
    marketInput.value = samples[sampleIndex];
    renderAnalysis(analyzeMarket(marketInput.value));
  });
}

if (marketInput) {
  renderAnalysis(analyzeMarket(marketInput.value));
}
