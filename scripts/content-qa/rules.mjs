export function normalizeText(value) {
  return String(value ?? '').normalize('NFKC').trim().toLowerCase().replace(/\s+/g, '');
}

export function textSimilarity(left, right) {
  const a = normalizeText(left);
  const b = normalizeText(right);
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.length === 1 || b.length === 1) return 0;
  const bigrams = (value) => {
    const counts = new Map();
    for (let index = 0; index < value.length - 1; index += 1) {
      const gram = value.slice(index, index + 2);
      counts.set(gram, (counts.get(gram) ?? 0) + 1);
    }
    return counts;
  };
  const aGrams = bigrams(a);
  const bGrams = bigrams(b);
  let intersection = 0;
  for (const [gram, count] of aGrams) {
    intersection += Math.min(count, bGrams.get(gram) ?? 0);
  }
  return (2 * intersection) / (a.length + b.length - 2);
}

function numbersIn(value) {
  return (String(value ?? '').normalize('NFKC').match(/\d+(?:[.,]\d+)?/g) ?? [])
    .map((number) => number.replace(/,/g, ''))
    .sort();
}

function sameNumbers(left, right) {
  const a = numbersIn(left);
  const b = numbersIn(right);
  return a.length === b.length && a.every((number, index) => number === b[index]);
}

function hasJapaneseNegation(value) {
  const text = String(value ?? '').replace(/すみません/g, '');
  return /(ない|なかった|ません|ませんでした|ずに)/.test(text);
}

function hasKoreanNegation(value) {
  return /(않|못|없|지\s*않)/.test(String(value ?? ''));
}

function hasJapaneseQuestion(value) {
  return /[?？]|か[。]?$/.test(String(value ?? '').trim());
}

function hasKoreanQuestion(value) {
  return /[?]|까|는지|나요|습니까/.test(String(value ?? ''));
}

function finding(ruleId, severity, message) {
  return { ruleId, severity, message };
}

export function compareTranslation(source, engineA, engineB, backTranslation) {
  const findings = [];
  const metrics = { engineSimilarity: null, backSimilarity: null };
  if (!String(engineA ?? '').trim()) {
    findings.push(finding('translation_missing', 'warning', '번역 결과가 없습니다.'));
    return { findings, metrics };
  }

  if (String(engineB ?? '').trim()) {
    const similarity = textSimilarity(engineA, engineB);
    metrics.engineSimilarity = similarity;
    if (similarity < 0.45) {
      findings.push(finding('translation_engine_conflict', 'error', `두 번역 엔진의 유사도가 ${(similarity * 100).toFixed(1)}%로 낮습니다.`));
    } else if (similarity < 0.7) {
      findings.push(finding('translation_engine_similarity_low', 'warning', `두 번역 엔진의 유사도가 ${(similarity * 100).toFixed(1)}%입니다.`));
    }
  }

  if (String(backTranslation ?? '').trim()) {
    const similarity = textSimilarity(source, backTranslation);
    metrics.backSimilarity = similarity;
    if (similarity < 0.35) {
      findings.push(finding('back_translation_similarity_low', 'warning', `역번역 유사도가 ${(similarity * 100).toFixed(1)}%로 낮습니다.`));
    }
    if (!sameNumbers(source, backTranslation)) {
      findings.push(finding('translation_number_mismatch', 'error', '원문과 역번역의 숫자가 다릅니다.'));
    }
  }

  if (!sameNumbers(source, engineA)) {
    findings.push(finding('translation_number_mismatch', 'error', '원문과 번역문의 숫자가 다릅니다.'));
  }
  if (hasJapaneseNegation(source) && !hasKoreanNegation(engineA)) {
    findings.push(finding('translation_negation_mismatch', 'warning', '원문의 부정 표현이 번역문에서 확인되지 않습니다.'));
  }
  if (hasJapaneseQuestion(source) && !hasKoreanQuestion(engineA)) {
    findings.push(finding('translation_question_mismatch', 'warning', '원문의 의문 표현이 번역문에서 확인되지 않습니다.'));
  }

  const hangulCount = (String(engineA).match(/[가-힣]/g) ?? []).length;
  const kanaCount = (String(engineA).match(/[\u3040-\u30ff]/g) ?? []).length;
  if (String(engineA).length > 10 && kanaCount > 0 && hangulCount === 0) {
    findings.push(finding('translation_untranslated_script', 'warning', '번역문에 한국어 대신 일본어 문자가 남아 있습니다.'));
  }

  const ratio = String(engineA).length / Math.max(1, String(source).length);
  if (ratio < 0.35 || ratio > 3) {
    findings.push(finding('translation_length_outlier', 'info', `원문 대비 번역문 길이 비율이 ${ratio.toFixed(2)}입니다.`));
  }
  return { findings, metrics };
}

export function inspectExample(word, example, translation) {
  const findings = [];
  if (!String(example.japanese ?? '').trim() || !String(example.korean ?? '').trim()) {
    findings.push(finding('example_empty', 'error', '예문 또는 한국어 번역이 비어 있습니다.'));
  }
  const candidates = [word.japanese, ...String(word.kanaReading ?? '').split('／')].filter(Boolean);
  if (!candidates.some((candidate) => String(example.japanese ?? '').includes(candidate))) {
    findings.push(finding('example_target_missing', 'error', '예문에서 대상 단어 또는 읽기를 찾지 못했습니다.'));
  }

  const comparison = translation
    ? compareTranslation(example.japanese, translation.engineA, translation.engineB, translation.backTranslation)
    : { findings: [finding('translation_missing', 'warning', '아직 번역 검사가 실행되지 않았습니다.')], metrics: {} };
  findings.push(...comparison.findings);
  const hasError = findings.some((item) => item.severity === 'error');
  const hasWarning = findings.some((item) => item.severity === 'warning');
  const status = hasError ? 'conflict' : hasWarning ? 'review_needed' : 'machine_checked';
  return { status, findings, metrics: comparison.metrics };
}

function posMatches(partOfSpeech, codes, isSuruComposite = false) {
  return codes.some((code) => {
    if (partOfSpeech === 'noun') return code === 'n' || code.startsWith('n-') || ['pn', 'suf'].includes(code);
    if (partOfSpeech === 'verb') return code.startsWith('v') || (isSuruComposite && code === 'n');
    if (partOfSpeech === 'i-adjective') return code === 'adj-i' || code === 'adj-ix';
    if (partOfSpeech === 'na-adjective') return code === 'adj-na';
    if (partOfSpeech === 'adverb') return code === 'adv';
    if (partOfSpeech === 'expression') return ['exp', 'int', 'adv', 'pn', 'n'].includes(code);
    if (partOfSpeech === 'numeral') return ['num', 'n', 'ctr', 'adv', 'adj-na'].includes(code);
    return true;
  });
}

export function inspectReading(word, entries) {
  const findings = [];
  if (!entries.length) {
    findings.push(finding('dictionary_entry_missing', 'warning', 'JMdict에서 동일한 표기를 찾지 못했습니다.'));
    return { status: 'review_needed', findings, proposedReadings: [], dictionaryEntryIds: [], posCodes: [] };
  }

  const isSuruComposite = word.japanese.length > 2 && word.japanese.endsWith('する') && !entries.some((entry) => entry.expressions.includes(word.japanese));
  const currentReadings = String(word.kanaReading ?? '')
    .split('／')
    .map((reading) => isSuruComposite ? reading.replace(/する$/, '') : reading)
    .map(normalizeText)
    .filter(Boolean);
  const dictionaryEntryIds = entries.map((entry) => entry.id);
  const posCodes = [...new Set(entries.flatMap((entry) => entry.pos))];

  if (!currentReadings.length) {
    findings.push(finding('reading_empty', 'error', '현재 가나 읽기가 비어 있습니다.'));
  }
  const allReadings = new Set(entries.flatMap((entry) => entry.readings.map(normalizeText)));
  const matchedCurrentReadings = currentReadings.filter((reading) => allReadings.has(reading));
  const readingsMatch = currentReadings.length > 0 && matchedCurrentReadings.length === currentReadings.length;
  const partialMatch = matchedCurrentReadings.length > 0 && !readingsMatch;
  const matchedEntries = entries.filter((entry) => {
    const readings = entry.readings.map(normalizeText);
    return matchedCurrentReadings.some((reading) => readings.includes(reading));
  });
  const proposedSourceReadings = readingsMatch
    ? matchedCurrentReadings
    : (matchedEntries.length ? matchedEntries : entries).flatMap((entry) => entry.readings);
  const proposedReadings = [...new Set(proposedSourceReadings)]
    .map((reading) => isSuruComposite ? `${reading}する` : reading);

  if (partialMatch) {
    const missing = currentReadings.filter((reading) => !allReadings.has(reading));
    findings.push(finding('dictionary_reading_partial_match', 'warning', `복수 읽기 중 ${missing.join(', ')}는 선택한 사전 항목에서 확인하지 못했습니다.`));
  } else if (currentReadings.length && !readingsMatch) {
    findings.push(finding('dictionary_reading_mismatch', 'error', `현재 읽기(${word.kanaReading})가 사전 읽기와 다릅니다. 후보: ${proposedReadings.join(', ')}`));
  } else if (readingsMatch && !matchedEntries.some((entry) => posMatches(word.partOfSpeech, entry.pos, isSuruComposite))) {
    findings.push(finding('part_of_speech_mismatch', 'warning', `현재 품사(${word.partOfSpeech})가 사전 품사(${posCodes.join(', ')})와 다를 수 있습니다.`));
  } else if (readingsMatch && isSuruComposite) {
    findings.push(finding('suru_composite_match', 'info', '명사+する 형태의 복합 동사로 사전 어간과 대조했습니다.'));
  }

  const hasError = findings.some((item) => item.severity === 'error');
  const hasWarning = findings.some((item) => item.severity === 'warning');
  return {
    status: hasError ? 'conflict' : hasWarning ? 'review_needed' : 'dictionary_checked',
    findings,
    proposedReadings,
    dictionaryEntryIds,
    posCodes,
  };
}
