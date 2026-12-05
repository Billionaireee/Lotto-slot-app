// 당첨번호 데이터(data/draws.json) 갱신 스크립트
//
// 1) 자동:   node scripts/update-draws.mjs
//    → 다음 회차 결과를 동행복권에서 가져와 봅니다. (사이트 구조가 바뀌면 실패할 수 있어요)
// 2) 수동:   node scripts/update-draws.mjs 1253 3 11 20 27 35 41 7
//    → 회차, 번호 6개, 보너스 순서로 직접 넣어요. GitHub Actions 화면에서도 할 수 있어요.
import fs from 'node:fs';

const FILE = new URL('../data/draws.json', import.meta.url);
const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const latest = data.draws[0];

function drawDate(round) {
  // 회차는 매주 토요일 1씩 늘어나요.
  const base = Date.UTC(...latest.d.split('-').map((v, i) => (i === 1 ? +v - 1 : +v)));
  return new Date(base + (round - latest.r) * 7 * 864e5).toISOString().slice(0, 10);
}

function valid(n, b) {
  const all = [...n, b];
  return n.length === 6 && new Set(all).size === 7 && all.every((x) => Number.isInteger(x) && x >= 1 && x <= 45);
}

function save(entry) {
  if (data.draws.some((d) => d.r === entry.r)) { console.log(`${entry.r}회는 이미 있어요.`); return false; }
  data.draws.unshift(entry);
  data.draws = data.draws.slice(0, 60);
  data.updated = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n');
  console.log(`${entry.r}회 추가: ${entry.n.join(', ')} + ${entry.b}`);
  return true;
}

async function fetchRound(round) {
  // 동행복권의 예전 JSON 주소. 응답 형식: drwtNo1..6, bnusNo, drwNoDate, firstWinamnt
  const url = `https://www.dhlottery.co.kr/common.do?method=getLottoNumber&drwNo=${round}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (lotto-slot updater)' } });
  const text = await res.text();
  let j;
  try { j = JSON.parse(text); } catch { throw new Error('JSON이 아닌 응답 (사이트 구조 변경 가능성)'); }
  if (j.returnValue !== 'success') return null; // 아직 추첨 전
  const n = [j.drwtNo1, j.drwtNo2, j.drwtNo3, j.drwtNo4, j.drwtNo5, j.drwtNo6].map(Number).sort((a, b) => a - b);
  const entry = { r: round, d: j.drwNoDate || drawDate(round), n, b: Number(j.bnusNo) };
  if (j.firstWinamnt) entry.p = { 1: Number(j.firstWinamnt).toLocaleString('ko-KR') + '원' };
  return entry;
}

const args = process.argv.slice(2).map(Number);
if (args.length) {
  const [r, ...rest] = args;
  const n = rest.slice(0, 6).sort((a, b) => a - b), b = rest[6];
  if (!r || !valid(n, b)) { console.error('형식: 회차 번호6개 보너스  (예: 1253 3 11 20 27 35 41 7)'); process.exit(1); }
  save({ r, d: drawDate(r), n, b });
} else {
  const next = latest.r + 1;
  try {
    const entry = await fetchRound(next);
    if (!entry) console.log(`${next}회 결과가 아직 없어요.`);
    else if (!valid(entry.n, entry.b)) console.log('가져온 번호가 이상해서 저장하지 않았어요.', entry);
    else save(entry);
  } catch (e) {
    console.log(`자동으로 가져오지 못했어요: ${e.message}`);
    console.log('GitHub → Actions → "당첨번호 업데이트" → Run workflow 에서 직접 입력할 수 있어요.');
  }
}
