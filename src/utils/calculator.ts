/**
 * 호주 개인의료보험 리베이트, 할증, 스코어링 및 브로커 어드바이스 계산 유틸리티
 */

// 소득 등급 정의 (Family 기준)
export type IncomeTier = 'base' | 'tier1' | 'tier2' | 'tier3';

// 사용자의 맞춤형 진단 질문 응답 구조
export interface SurveyAnswers {
  hasCardiacHistory: boolean;   // 본인의 심장 질환 수술 이력 여부 (Bypass 등)
  needsEndoscopy: boolean;      // 배우자의 매년 정기 대장 내시경 검사 여부
  wantsRewards: boolean;        // 걷기 운동 등 모바일 웰니스 리워드 선호 여부
  dentalFocus: boolean;         // 일반 치과 정기 검진 및 한도 극대화 선호 여부
  strategyChoice: 'bronze-plus' | 'silver'; // 사용자가 최종 선택한 비교 전략 (Bronze Plus 유지 vs Silver 업그레이드)
}

export interface FamilyProfile {
  primaryBirthYear: number;
  primaryBirthMonth: number;
  partnerBirthYear: number;
  partnerBirthMonth: number;
  childBirthYear: number;
  childBirthMonth: number;
  incomeTier: IncomeTier;
  lhcLoading: number; // LHC 할증률 (0 ~ 70%)
}

/**
 * 특정 생년월일을 기준으로 현재(2026년 7월) 만 나이를 계산합니다.
 */
export function calculateAge(birthYear: number, birthMonth: number, currentYear = 2026, currentMonth = 7): number {
  let age = currentYear - birthYear;
  if (currentMonth < birthMonth) {
    age--;
  }
  return age;
}

/**
 * 가족 구성원 중 가장 나이가 많은 사람의 연령을 구합니다.
 */
export function getOldestAge(profile: FamilyProfile, currentYear = 2026, currentMonth = 7): number {
  const primaryAge = calculateAge(profile.primaryBirthYear, profile.primaryBirthMonth, currentYear, currentMonth);
  const partnerAge = calculateAge(profile.partnerBirthYear, profile.partnerBirthMonth, currentYear, currentMonth);
  return Math.max(primaryAge, partnerAge);
}

/**
 * 2026년 기준 연령 및 소득 등급에 따른 호주 정부 리베이트(Rebate) 비율을 구합니다.
 */
export function getRebateRate(incomeTier: IncomeTier, oldestAge: number): number {
  if (incomeTier === 'base') {
    if (oldestAge < 65) return 24.608;
    if (oldestAge < 70) return 28.710;
    return 32.812;
  }
  if (incomeTier === 'tier1') {
    if (oldestAge < 65) return 16.405;
    if (oldestAge < 70) return 20.507;
    return 24.608;
  }
  if (incomeTier === 'tier2') {
    if (oldestAge < 65) return 8.202;
    if (oldestAge < 70) return 12.303;
    return 16.405;
  }
  return 0.0;
}

/**
 * 실제 납부 보험료(Net Premium)를 계산합니다.
 */
export function calculateNetPremium(
  basePremium: number,
  incomeTier: IncomeTier,
  oldestAge: number,
  lhcLoading: number
): number {
  const rebateRate = getRebateRate(incomeTier, oldestAge) / 100;
  const lhcFactor = lhcLoading / 100;
  
  const lhcCost = basePremium * lhcFactor;
  const rebateSavings = basePremium * rebateRate;
  
  const netPremium = basePremium + lhcCost - rebateSavings;
  return Math.max(0, netPremium);
}

/**
 * 만 65세가 되었을 때 상향 적용되는 정부 리베이트 비율과 비용 절감 예상 시뮬레이션을 생성합니다.
 */
export interface AgeSimulationResult {
  currentAge: number;
  yearsTo65: number;
  targetYear: number;
  currentRebateRate: number;
  futureRebateRate: number;
  currentNetPremium: number;
  futureNetPremium: number;
  monthlySavings: number;
  yearlySavings: number;
}

export function simulateAgeBasedSavings(
  basePremium: number,
  profile: FamilyProfile,
  currentYear = 2026,
  currentMonth = 7
): AgeSimulationResult | null {
  const oldestAge = getOldestAge(profile, currentYear, currentMonth);
  if (oldestAge >= 65) {
    return null;
  }
  
  const yearsTo65 = 65 - oldestAge;
  const targetYear = currentYear + yearsTo65;
  
  const currentRebateRate = getRebateRate(profile.incomeTier, oldestAge);
  const futureRebateRate = getRebateRate(profile.incomeTier, 65);
  
  const currentNetPremium = calculateNetPremium(basePremium, profile.incomeTier, oldestAge, profile.lhcLoading);
  const futureNetPremium = calculateNetPremium(basePremium, profile.incomeTier, 65, profile.lhcLoading);
  
  const monthlySavings = currentNetPremium - futureNetPremium;
  const yearlySavings = monthlySavings * 12;
  
  return {
    currentAge: oldestAge,
    yearsTo65,
    targetYear,
    currentRebateRate,
    futureRebateRate,
    currentNetPremium,
    futureNetPremium,
    monthlySavings,
    yearlySavings
  };
}

/**
 * 설문 응답에 따라 각 보험 상품의 적합도 점수(0~100점)를 계산합니다.
 */
export function calculateMatchScore(
  product: any,
  answers: SurveyAnswers,
  providerName: string
): number {
  let score = 70; // 기본 시작 점수
  
  // 1. 전략적 등급 일치 여부 (필수 필터와 유사하게 작동)
  if (answers.strategyChoice === 'silver') {
    if (product.hospitalLevel === 'Silver') score += 15;
    else score -= 30; // 실버 전략인데 브론즈이면 대폭 감점
  } else {
    if (product.hospitalLevel === 'Bronze Plus') score += 15;
    else score -= 15; // 브론즈 전략인데 실버이면 가격적 비효율로 소폭 감점
  }

  // 2. 대장 내시경 (Gastrointestinal Endoscopy) 보장 요구
  if (answers.needsEndoscopy) {
    // 모든 대조군은 기본적으로 Bronze Plus 이상이므로 endoscopy를 보장함
    if (product.hospitalLevel === 'Bronze Plus' || product.hospitalLevel === 'Silver') {
      score += 5;
    }
  }

  // 3. 웰니스 리워드 선호 여부
  if (answers.wantsRewards) {
    if (providerName === 'Medibank' || providerName === 'AIA Health') {
      score += 15; // 리워드 강점 브랜드 가점
    }
    if (providerName === 'HCF') {
      score -= 5; // 리워드보다는 순수 비영리 가격지향형이므로 소폭 감점
    }
  } else {
    // 리워드보다 저렴하고 안정적인걸 원함
    if (providerName === 'HCF' || providerName === 'HBF') {
      score += 10; // 비영리 브랜드 가점
    }
  }

  // 4. 치과(Dental) 및 일반 한도 집중 선호
  if (answers.dentalFocus) {
    const limits = product.extrasLimits;
    if (limits.generalDental.includes('$750') || limits.generalDental.includes('$800')) {
      score += 10;
    }
    if (limits.generalDental.includes('$600') || limits.generalDental.includes('$650')) {
      score -= 5;
    }
  }

  // 최대 100점, 최소 0점 바인딩
  return Math.max(0, Math.min(100, score));
}

/**
 * 설문 응답 및 가족 조건에 기반하여 가독성 높은 맞춤 브로커 한줄평 및 의학/재정 진단을 동적으로 만듭니다.
 */
export interface BrokerReport {
  overallEvaluation: string;
  cardiacAdvice: string;
  endoscopyAdvice: string;
  strategyAdvice: string;
}

export function generateBrokerReport(answers: SurveyAnswers): BrokerReport {
  let overallEvaluation = '';
  let cardiacAdvice = '';
  let endoscopyAdvice = '';
  let strategyAdvice = '';

  // 1. 심장 수술 이력에 관한 전문 진단
  if (answers.hasCardiacHistory) {
    cardiacAdvice = '본인께서는 이미 우회술(Bypass) 및 경동맥 우회수술을 두 차례 성공적으로 마치셨고 현재 안정기이십니다. 사립병원 심장 보장을 계속 가져가려면 원래 Silver 등급이 안전하지만, 추가 수술 우려가 낮고 월 약 $100 이상의 높은 추가 비용이 가계에 큰 부담이 되신다면 현재 등급인 Bronze Plus를 영리하게 활용하시는 노선도 충분히 합리적입니다.';
  } else {
    cardiacAdvice = '심혈관 질환에 대한 특수 보장 요구사항이 없으시므로, 굳이 고비용의 Silver 등급으로 올리실 필요가 없습니다.';
  }

  // 2. 대장 내시경 정기 검사 분석
  if (answers.needsEndoscopy) {
    endoscopyAdvice = '배우자님의 매년 대장 내시경 검사는 호주 건강보험 등급 상 Bronze Plus 이상에서 보장됩니다. 호주 건강보험 이관법(Portability Laws)에 의거, 타사의 동일한 Bronze Plus 또는 Silver 등급으로 이관하셔도 이전 HBF에서 이미 채운 대기 기간이 100% 면제 및 승계되므로 갈아탄 첫날부터 대장 내시경 보장을 즉시 받으실 수 있습니다.';
  } else {
    endoscopyAdvice = '정기 내시경 검사를 고려하지 않으신다면 Hospital 등급 선정에 제약이 적으나, 가족의 연령대를 고려해 대장내시경 보장이 기본 탑재된 Bronze Plus 등급 밑으로는 내리지 않는 것을 권장합니다.';
  }

  // 3. 사용자가 선택한 최종 전략에 따른 평가
  if (answers.strategyChoice === 'bronze-plus') {
    overallEvaluation = '실용적 가성비(Bronze Plus) 유지 전략을 최종 선택하셨습니다. 불필요한 과잉 보험료 지출을 막고 월 $280대의 실속 있는 비용 체계를 갖추시는 최선의 실용적 노선입니다.';
    strategyAdvice = 'HBF에서 타사 Bronze Plus로 이관하실 경우, 대장 내시경과 같은 기본 수술 보장을 유지한 채로 HCF(최대 월 $16.00 절감)나 Medibank로 옮기시는 것이 비용 및 50대 웰니스 혜택 측면에서 가장 훌륭한 선택지입니다.';
  } else {
    overallEvaluation = '심장 보장 강화(Silver 업그레이드) 전략을 최종 선택하셨습니다. 향후 재발 가능성이나 심혈관 계통의 철저한 사립병원 수술 및 입원비 걱정을 완전히 덜어내는 프리미엄 안심 노선입니다.';
    strategyAdvice = 'Silver로 업그레이드 시, 기저질환(Pre-existing conditions)으로 분류되어 심장 관련 추가 치료에 대해 12개월의 대기 기간이 새로 개시됩니다. 따라서 현재 건강 상태가 안정적이고 향후 1년간 예정된 심장 수술이 없을 때 미리 업그레이드해 두시는 전략이 현명합니다.';
  }

  return {
    overallEvaluation,
    cardiacAdvice,
    endoscopyAdvice,
    strategyAdvice
  };
}
