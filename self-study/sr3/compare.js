const urls = [
  'https://typicode.com',
  'https://typicode.com',
  'https://typicode.com',
];

const urlsWithError = [
  ...urls,
  'https://httpbin.org',
];

async function fetchWithTimeout(url, timeoutMs = 2000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP статус: ${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

async function loadSequential(list) {
  const start = performance.now();
  const results = [];

  for (const url of list) {
    try {
      const data = await fetchWithTimeout(url);
      results.push({ url, status: 'ok', title: data.title || data.name });
    } catch (err) {
      results.push({ url, status: 'error', reason: err.name === 'AbortError' ? 'Таймаут' : err.message });
    }
  }

  const time = +(performance.now() - start).toFixed(2);
  return { time, results };
}

async function loadParallel(list) {
  const start = performance.now();

  const settled = await Promise.allSettled(list.map((url) => fetchWithTimeout(url)));
  const results = settled.map((item, idx) => {
    if (item.status === 'fulfilled') {
      return { url: list[idx], status: 'ok', title: item.value.title || item.value.name };
    }
    const reason = item.reason?.name === 'AbortError' ? 'Таймаут' : item.reason?.message;
    return { url: list[idx], status: 'error', reason };
  });

  const time = +(performance.now() - start).toFixed(2);
  return { time, results };
}

async function run() {
  const seqTimes = [];
  const parTimes = [];

  console.log('=== Замеры (3 запуска по 3 URL) ===\n');

  for (let i = 1; i <= 3; i++) {
    const seq = await loadSequential(urls);
    const par = await loadParallel(urls);
    seqTimes.push(seq.time);
    parTimes.push(par.time);
    console.log(`Запуск ${i}: Послідовно = ${seq.time} мс | Паралельно = ${par.time} мс`);
  }

  const avgSeq = (seqTimes.reduce((a, b) => a + b, 0) / seqTimes.length).toFixed(2);
  const avgPar = (parTimes.reduce((a, b) => a + b, 0) / parTimes.length).toFixed(2);

  console.log('\n=== Середній час ===');
  console.log(`Послідовно: ${avgSeq} мс`);
  console.log(`Паралельно: ${avgPar} мс`);

  console.log('\n=== Перевірка обробки помилок та таймауту (4-й URL) ===');
  const errorTest = await loadParallel(urlsWithError);
  console.log(`Час з 4-м проблемним URL: ${errorTest.time} мс`);
  console.table(errorTest.results);
}

run();