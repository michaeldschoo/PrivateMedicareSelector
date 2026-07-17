import React, { useState, useMemo } from 'react';
import { 
  Heart, 
  ShieldAlert, 
  CheckCircle, 
  Activity, 
  FileText, 
  Sparkles, 
  RefreshCw, 
  ArrowRight, 
  ArrowLeft, 
  DollarSign, 
  Award, 
  TrendingDown,
  Info,
  Calendar,
  Users
} from 'lucide-react';
import { 
  insuranceProducts, 
  CURRENT_INSURANCE_ID 
} from './data/insuranceData';
import { 
  calculateAge, 
  getOldestAge, 
  calculateNetPremium, 
  simulateAgeBasedSavings,
  calculateMatchScore,
  generateBrokerReport,
  getRebateRate
} from './utils/calculator';
import type { IncomeTier, FamilyProfile, SurveyAnswers } from './utils/calculator';

export default function App() {
  // 1. 기본 가족 프로필 설정 (1967년 5월생 본인, 1971년 10월생 배우자, 2014년 6월생 자녀)
  const [profile, setProfile] = useState<FamilyProfile>({
    primaryBirthYear: 1967,
    primaryBirthMonth: 5,
    partnerBirthYear: 1971,
    partnerBirthMonth: 10,
    childBirthYear: 2014,
    childBirthMonth: 6,
    incomeTier: 'base',
    lhcLoading: 0
  });

  // 2. 맞춤형 건강 진단 설문 상태
  const [surveyAnswers, setSurveyAnswers] = useState<SurveyAnswers>({
    hasCardiacHistory: true, // 사용자가 bypass, 경동맥 수술 이력 언급하심
    needsEndoscopy: true,    // 배우자가 매년 대장내시경 정기 검진
    wantsRewards: true,      // 웰니스 리워드 기본 선호
    dentalFocus: false,      // 치과 정밀 한도
    strategyChoice: 'bronze-plus' // 기본적으로 실버 비용 부담으로 가성비 선호
  });

  // 3. 위자드 단계 관리 ('wizard' 진행 중 또는 'dashboard' 결과 확인 상태)
  const [wizardStep, setWizardStep] = useState<number>(1);
  const [showDashboard, setShowDashboard] = useState<boolean>(false);

  // 4. 아코디언 형태로 각 제품 상세정보 펼침 상태 관리
  const [expandedProductId, setExpandedProductId] = useState<string | null>(null);

  // 나이 계산
  const primaryAge = calculateAge(profile.primaryBirthYear, profile.primaryBirthMonth);
  const partnerAge = calculateAge(profile.partnerBirthYear, profile.partnerBirthMonth);
  const childAge = calculateAge(profile.childBirthYear, profile.childBirthMonth);
  const oldestAge = getOldestAge(profile);

  // 현재 가입 상품 (HBF) 기준 정보 구하기
  const hbfProduct = useMemo(() => {
    return insuranceProducts.find(p => p.id === CURRENT_INSURANCE_ID)!;
  }, []);

  // HBF 실제 납부 보험료 (리베이트 및 LHC 반영)
  const calculatedCurrentHbfPremium = useMemo(() => {
    return calculateNetPremium(
      hbfProduct.baseMonthlyPremium,
      profile.incomeTier,
      oldestAge,
      profile.lhcLoading
    );
  }, [profile.incomeTier, oldestAge, profile.lhcLoading]);

  // 사용자가 실제로 매달 지불하는 액수 ($298.57) - 벤치마크용
  const currentHbfPaidMonthly = 298.57;

  // 맞춤형 스코어 계산 및 정렬된 상품 리스트 도출
  const evaluatedProducts = useMemo(() => {
    return insuranceProducts
      .map(product => {
        // 실시간 net premium 계산
        const netPremium = calculateNetPremium(
          product.baseMonthlyPremium,
          profile.incomeTier,
          oldestAge,
          profile.lhcLoading
        );
        
        // 적합도 매칭 스코어 계산
        const matchScore = calculateMatchScore(product, surveyAnswers, product.provider);

        // HBF 대비 차액 (세후 기준)
        // 벤치마크는 사용자가 실제로 체감하는 납부액 $298.57 기준
        const diffFromCurrent = product.id === CURRENT_INSURANCE_ID 
          ? 0 
          : netPremium - currentHbfPaidMonthly;

        return {
          ...product,
          netPremium,
          matchScore,
          diffFromCurrent
        };
      })
      .sort((a, b) => {
        // HBF는 항상 비교 기준이므로 최상단 부근에 고정하고 나머지는 스코어 내림차순 정렬
        if (a.id === CURRENT_INSURANCE_ID) return -1;
        if (b.id === CURRENT_INSURANCE_ID) return 1;
        return b.matchScore - a.matchScore;
      });
  }, [profile, surveyAnswers]);

  // 가장 높은 스코어를 기록한 추천 상품 (HBF 제외)
  const topRecommendedProduct = useMemo(() => {
    const nonHbf = evaluatedProducts.filter(p => p.id !== CURRENT_INSURANCE_ID);
    return nonHbf.length > 0 ? nonHbf[0] : null;
  }, [evaluatedProducts]);

  // 전문 브로커 진단 리포트 생성
  const brokerReport = useMemo(() => {
    return generateBrokerReport(surveyAnswers);
  }, [surveyAnswers]);

  // 미래 시뮬레이션 결과 (HBF 기준)
  const ageSimulation = useMemo(() => {
    return simulateAgeBasedSavings(hbfProduct.baseMonthlyPremium, profile);
  }, [profile]);

  // 소득 선택 변경 핸들러
  const handleIncomeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setProfile(prev => ({ ...prev, incomeTier: e.target.value as IncomeTier }));
  };

  // 설문 응답 토글 헬퍼
  const toggleSurveyAnswer = (key: keyof Omit<SurveyAnswers, 'strategyChoice'>) => {
    setSurveyAnswers(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleStrategyChoice = (strategy: 'bronze-plus' | 'silver') => {
    setSurveyAnswers(prev => ({
      ...prev,
      strategyChoice: strategy
    }));
  };

  const handleStartWizard = () => {
    setWizardStep(1);
    setShowDashboard(false);
  };

  const handleNextStep = () => {
    if (wizardStep < 3) {
      setWizardStep(prev => prev + 1);
    } else {
      setShowDashboard(true);
    }
  };

  const handlePrevStep = () => {
    if (wizardStep > 1) {
      setWizardStep(prev => prev - 1);
    }
  };

  return (
    <div className="app-container">
      {/* 백그라운드 빛 효과 */}
      <div className="bg-glow bg-glow-1"></div>
      <div className="bg-glow bg-glow-2"></div>

      {/* 헤더 */}
      <header className="app-header">
        <div className="header-badge">
          <Sparkles className="icon-sparkle" size={14} />
          <span>Australia Private Health Insurance Finder</span>
        </div>
        <h1>맞춤형 개인건강보험 비교 & 시큐리티 컨설팅</h1>
        <p className="subtitle">
          South Penrith 거주 50대 가족을 위한 특별 웰니스 혜택, 정기 대장내시경 보장법(Portability) 및 심혈관 질환 이력에 근거한 최적의 상품을 찾아드립니다.
        </p>
      </header>

      {/* 메인 콘텐츠 영역: 위자드 모드 vs 대시보드 결과 모드 */}
      {!showDashboard ? (
        // ==================== [진단 위자드 화면] ====================
        <div className="wizard-outer-container">
          <div className="card wizard-card">
            <div className="wizard-progress-bar-container">
              <div className="wizard-progress-bar" style={{ width: `${(wizardStep / 3) * 100}%` }}></div>
            </div>
            
            <div className="card-header flex-between">
              <div className="flex-align-center gap-2">
                <Activity className="icon-title" size={20} />
                <h2>1:1 맞춤 진단 컨설팅 ({wizardStep}/3 단계)</h2>
              </div>
              <span className="step-indicator-text">Step {wizardStep} of 3</span>
            </div>

            <div className="wizard-content">
              {wizardStep === 1 && (
                <div className="wizard-step-body animate-fade-in">
                  <h3>1. 가족의 건강 상태 및 정기 검사 현황 진단</h3>
                  <p className="wizard-instruction-text">
                    호주 의료보험의 대기기간 면제 규칙(Portability Law) 및 심장 보장 등급을 매핑하기 위해 현재 상황을 선택해주세요.
                  </p>
                  
                  <div className="survey-options-group">
                    {/* 질문 1: 심장 우회수술 이력 */}
                    <div 
                      className={`survey-option-card ${surveyAnswers.hasCardiacHistory ? 'selected' : ''}`}
                      onClick={() => toggleSurveyAnswer('hasCardiacHistory')}
                    >
                      <div className="checkbox-custom">
                        {surveyAnswers.hasCardiacHistory && <CheckCircle size={18} className="text-primary" />}
                      </div>
                      <div className="option-details">
                        <strong>본인 (만 59세): 심장 질환 수술 이력 있음</strong>
                        <p>관상동맥 우회술(Bypass) 또는 경동맥 우회수술 이력이 포함됩니다. 사립병원 심장 보장 분석에 활용됩니다.</p>
                      </div>
                    </div>

                    {/* 질문 2: 배우자 대장내시경 */}
                    <div 
                      className={`survey-option-card ${surveyAnswers.needsEndoscopy ? 'selected' : ''}`}
                      onClick={() => toggleSurveyAnswer('needsEndoscopy')}
                    >
                      <div className="checkbox-custom">
                        {surveyAnswers.needsEndoscopy && <CheckCircle size={18} className="text-primary" />}
                      </div>
                      <div className="option-details">
                        <strong>배우자 (만 54세): 매년 정기 대장 내시경 검사 대상</strong>
                        <p>Gastrointestinal Endoscopy 보장 유지 및 보험사 이관 시 대기 기간 면제 법률(Portability Law) 분석을 시행합니다.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {wizardStep === 2 && (
                <div className="wizard-step-body animate-fade-in">
                  <h3>2. 라이프스타일 및 리워드 선호도</h3>
                  <p className="wizard-instruction-text">
                    보험사별로 제공하는 비금전적 가치(운동 지원금, 마트 할인, 치과 무료 혜택 등)에 대한 선호를 수집합니다.
                  </p>
                  
                  <div className="survey-options-group">
                    {/* 질문 3: 웰니스 리워드 */}
                    <div 
                      className={`survey-option-card ${surveyAnswers.wantsRewards ? 'selected' : ''}`}
                      onClick={() => toggleSurveyAnswer('wantsRewards')}
                    >
                      <div className="checkbox-custom">
                        {surveyAnswers.wantsRewards && <CheckCircle size={18} className="text-primary" />}
                      </div>
                      <div className="option-details">
                        <strong>걷기 운동 및 모바일 앱 리워드 참여 선호</strong>
                        <p>AIA Vitality나 Medibank Live Better 등 주간 걷기 챌린지로 연 최대 $400 상당 마트 상품권 획득을 원합니다.</p>
                      </div>
                    </div>

                    {/* 질문 4: 치과 한도 강화 */}
                    <div 
                      className={`survey-option-card ${surveyAnswers.dentalFocus ? 'selected' : ''}`}
                      onClick={() => toggleSurveyAnswer('dentalFocus')}
                    >
                      <div className="checkbox-custom">
                        {surveyAnswers.dentalFocus && <CheckCircle size={18} className="text-primary" />}
                      </div>
                      <div className="option-details">
                        <strong>일반 치과(General Dental) 연간 한도 및 무상 스케일링 집중</strong>
                        <p>매년 치과 검진과 스케일링 비용 부담을 덜고 제휴 클리닉에서의 No Gap(본인부담금 $0) 혜택을 우선시합니다.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {wizardStep === 3 && (
                <div className="wizard-step-body animate-fade-in">
                  <h3>3. 최종 비교 분석 보험 등급 전략 선택</h3>
                  <p className="wizard-instruction-text">
                    심장 수술 이력이 있으시나 비용 부담을 고려하여 실속파 가성비 등급(Bronze Plus)을 유지할지, 아니면 안전을 보장하는 안심 등급(Silver)을 비교할지 골라주십시오.
                  </p>

                  <div className="strategy-selection-grid">
                    {/* 옵션 A: Bronze Plus */}
                    <div 
                      className={`strategy-card ${surveyAnswers.strategyChoice === 'bronze-plus' ? 'active' : ''}`}
                      onClick={() => handleStrategyChoice('bronze-plus')}
                    >
                      <div className="strategy-badge emerald">가성비 권장</div>
                      <Heart className="strategy-icon text-emerald" size={32} />
                      <h4>가성비 실속형 코스</h4>
                      <h5>Bronze Plus 유지</h5>
                      <p>
                        수술을 이미 마치셨고 월 $100 이상의 높은 추가 비용이 부담되므로, 대장내시경과 같은 기본 정기 보장을 챙기고 비용은 HBF 대비 최대로 절감하는 실속 노선입니다.
                      </p>
                      <div className="price-range-label">세후 예상 보험료: 월 $280 ~ $290대</div>
                    </div>

                    {/* 옵션 B: Silver */}
                    <div 
                      className={`strategy-card ${surveyAnswers.strategyChoice === 'silver' ? 'active' : ''}`}
                      onClick={() => handleStrategyChoice('silver')}
                    >
                      <div className="strategy-badge purple">보장 안심</div>
                      <ShieldAlert className="strategy-icon text-purple" size={32} />
                      <h4>심혈관 보장 안심 코스</h4>
                      <h5>Silver 업그레이드</h5>
                      <p>
                        향후 사립병원 입원을 동반한 심장 및 혈관계통 추가 수술/치료에 대해 100% 보장 받기를 원하시는 옵션입니다. 12개월의 대기 기간이 새로 부여되는 점을 인지합니다.
                      </p>
                      <div className="price-range-label">세후 예상 보험료: 월 $390 ~ $420대</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="wizard-footer flex-between">
              <button 
                className="btn btn-secondary" 
                onClick={handlePrevStep}
                disabled={wizardStep === 1}
              >
                <ArrowLeft size={16} />
                <span>이전</span>
              </button>

              <button className="btn btn-primary" onClick={handleNextStep}>
                <span>{wizardStep === 3 ? '진단서 보기' : '다음 단계'}</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        // ==================== [진단 결과 대시보드 화면] ====================
        <div className="dashboard-grid animate-fade-in">
          
          {/* 브로커의 AI 1:1 맞춤형 진단서 (대형 상단 배치) */}
          <div className="card broker-report-card">
            <div className="card-header flex-between">
              <div className="flex-align-center gap-2">
                <FileText className="icon-title text-gold" size={24} />
                <h2>AI 맞춤 건강보험 진단 보고서 (Broker's Diagnosis Advice)</h2>
              </div>
              <button className="btn btn-tiny" onClick={handleStartWizard}>
                <RefreshCw size={12} />
                <span>진단 다시 하기</span>
              </button>
            </div>
            
            <div className="broker-report-body">
              <div className="report-summary-box">
                <span className="summary-badge">진단 요약</span>
                <p>"{brokerReport.overallEvaluation}"</p>
              </div>

              <div className="report-detail-grid">
                {/* 1. 본인 심장 질환 분석 */}
                <div className="report-detail-card">
                  <div className="detail-header text-rose">
                    <Heart size={16} />
                    <span>본인 (만 59세) 심장 건강 보장 소견</span>
                  </div>
                  <p>{brokerReport.cardiacAdvice}</p>
                </div>

                {/* 2. 배우자 대장 내시경 분석 */}
                <div className="report-detail-card">
                  <div className="detail-header text-cyan">
                    <Activity size={16} />
                    <span>배우자 (만 54세) 대장내시경 검사 보장</span>
                  </div>
                  <p>{brokerReport.endoscopyAdvice}</p>
                </div>
              </div>

              <div className="report-caution-box">
                <ShieldAlert size={20} className="text-gold" />
                <div className="caution-content">
                  <strong>호주 건강보험 상식 & 전략 조언</strong>
                  <p>{brokerReport.strategyAdvice}</p>
                </div>
              </div>
            </div>
          </div>

          {/* 왼쪽 컬럼: 조건 입력 및 가입 요약 */}
          <div className="summary-dashboard">
            {/* 기본 입력 조건 요약 카드 */}
            <div className="card input-section">
              <div className="card-header">
                <Users className="icon-title" size={18} />
                <h2>기본 가입 프로필</h2>
              </div>

              <div className="input-group">
                <label className="input-label">
                  <Users size={16} />
                  <span>가족 구성원 생년 (만 나이)</span>
                </label>
                <div className="age-summary-badges">
                  <span>본인: 만 <strong>{primaryAge}</strong>세</span>
                  <span>배우자: 만 <strong>{partnerAge}</strong>세</span>
                  <span>자녀: 만 <strong>{childAge}</strong>세</span>
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">
                  <DollarSign size={16} />
                  <span>가구 연소득 (정부 리베이트 등급)</span>
                </label>
                <select 
                  className="select-custom w-full"
                  value={profile.incomeTier}
                  onChange={handleIncomeChange}
                >
                  <option value="base">Base Tier ($194,000 이하 - 최대 리베이트)</option>
                  <option value="tier1">Tier 1 ($194,001 ~ $254,000)</option>
                  <option value="tier2">Tier 2 ($254,001 ~ $388,000)</option>
                  <option value="tier3">Tier 3 ($388,001 초과 - 리베이트 없음)</option>
                </select>
                <div className="rebate-info">
                  현재 최고연령자 연령 만 {oldestAge}세 기준 정부 보조 비율: 
                  <span className="highlight-text ml-1">
                    {getRebateRate(profile.incomeTier, oldestAge).toFixed(3)}%
                  </span>
                </div>
              </div>

              <div className="input-group">
                <div className="flex-between">
                  <label className="input-label">
                    <Activity size={16} />
                    <span>LHC 할증률 (Lifetime Health Cover)</span>
                  </label>
                  <span className="slider-val">{profile.lhcLoading}%</span>
                </div>
                <div className="slider-container">
                  <input 
                    type="range" 
                    min="0" 
                    max="70" 
                    step="2" 
                    className="slider-custom"
                    value={profile.lhcLoading}
                    onChange={(e) => setProfile(prev => ({ ...prev, lhcLoading: Number(e.target.value) }))}
                  />
                </div>
                <div className="input-help">
                  만 31세 이후 가입이 늦어진 해마다 2%씩 할증 (현재 설정: 할증 없음)
                </div>
              </div>

              {/* 현재 가입 중인 HBF 기준박스 */}
              <div className="current-hbf-summary">
                <span className="hbf-badge">HBF 현재 가입 조건</span>
                <div className="hbf-details">
                  <div><strong>Hospital:</strong> Bronze Hospital Plus (Excess $750)</div>
                  <div><strong>Extras:</strong> Flex 50 (50% 환급)</div>
                  <div className="hbf-premium-row">
                    <span>실제 납부액:</span>
                    <span className="price">${currentHbfPaidMonthly.toFixed(2)} <small>/ 월</small></span>
                  </div>
                  <div className="hbf-calculated-note">
                    (리베이트 계산 적용 시: ${calculatedCurrentHbfPremium.toFixed(2)}/월)
                  </div>
                </div>
              </div>
            </div>
            
            {/* 만 65세 리베이트 시뮬레이션 카드 */}
            {ageSimulation && (
              <div className="card future-simulation-card">
                <div className="card-header">
                  <Calendar className="icon-title text-purple" size={18} />
                  <h2>만 65세 리베이트 인상 시뮬레이터</h2>
                </div>
                <div className="promo-content">
                  <p className="sim-intro">
                    가장 연장자(사용자님) 기준 만 65세 도달 시 정부 리베이트 비율이 
                    <strong className="text-purple"> {ageSimulation.currentRebateRate.toFixed(3)}%</strong>에서 
                    <strong className="text-purple"> {ageSimulation.futureRebateRate.toFixed(3)}%</strong>로 증가합니다.
                  </p>
                  
                  <div className="sim-stats">
                    <div className="stat">
                      <span>도달 예정 연도</span>
                      <strong>{ageSimulation.targetYear}년 (앞으로 {ageSimulation.yearsTo65}년 후)</strong>
                    </div>
                    <div className="stat">
                      <span>HBF 예상 실실납부액</span>
                      <strong>
                        <del>${currentHbfPaidMonthly.toFixed(2)}</del> ➜ ${ageSimulation.futureNetPremium.toFixed(2)}/월
                      </strong>
                    </div>
                    <div className="stat highlight-stat">
                      <span>리베이트 상승에 따른 절감</span>
                      <strong className="text-emerald">월 -${ageSimulation.monthlySavings.toFixed(2)} (연간 -${ageSimulation.yearlySavings.toFixed(2)})</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 오른쪽 컬럼: 최적의 매칭 추천 및 비교 리스트 */}
          <div className="summary-dashboard">
            {/* Top Match 추천 카드 */}
            {topRecommendedProduct && (
              <div className="card promo-card">
                <span className="badge-best-value">AI 최적 적합도 1위</span>
                <div className="card-header">
                  <Award className="icon-title text-emerald" size={22} />
                  <h2>추천 상품 분석</h2>
                </div>
                
                <div className="promo-content">
                  <div className="provider-name" style={{ color: topRecommendedProduct.providerColor }}>
                    {topRecommendedProduct.provider}
                  </div>
                  <div className="product-title">
                    {topRecommendedProduct.hospitalName} ({topRecommendedProduct.hospitalLevel}) + {topRecommendedProduct.extrasName}
                  </div>

                  <div className="price-compare">
                    <div className="price-box">
                      <span className="label">정부 리베이트 적용 후</span>
                      <span className="value">
                        ${topRecommendedProduct.netPremium.toFixed(2)} <small>/ 월</small>
                      </span>
                    </div>
                    
                    <div className="separator"></div>
                    
                    <div className="savings-box">
                      <span className="label">현재 HBF ($298.57) 대비</span>
                      <span className={`value ${topRecommendedProduct.diffFromCurrent <= 0 ? 'text-emerald' : 'text-rose'}`}>
                        {topRecommendedProduct.diffFromCurrent <= 0 ? (
                          <>월 -${Math.abs(topRecommendedProduct.diffFromCurrent).toFixed(2)} 절약</>
                        ) : (
                          <>월 +${Math.abs(topRecommendedProduct.diffFromCurrent).toFixed(2)} 추가</>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="key-highlights">
                    <strong>추천 강점 및 혜택 요약:</strong>
                    {topRecommendedProduct.highlights.slice(0, 3).map((hl, i) => (
                      <div className="hl-item" key={i}>
                        <CheckCircle size={14} className="text-emerald shrink-0" style={{ marginTop: '2px' }} />
                        <span>{hl}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 시니어 특별 웰니스 프로그램 비교 */}
            <div className="card info-card">
              <div className="card-header">
                <Sparkles className="icon-title text-gold" size={18} />
                <h2>50대 후반 주요 맞춤형 혜택 포인트</h2>
              </div>
              <div className="senior-features-list">
                <div className="feature-item">
                  <Activity size={18} className="text-gold shrink-0" style={{ marginTop: '2px' }} />
                  <div>
                    <strong>웰니스 적립 제도 적극 활용</strong>
                    <p>Medibank, AIA Health 등은 걷기 등 일상적인 건강 관리 달성 시 기프트카드를 증정해 실질 체감 보험료를 한층 더 낮춰줍니다.</p>
                  </div>
                </div>

                <div className="feature-item">
                  <Heart size={18} className="text-rose shrink-0" style={{ marginTop: '2px' }} />
                  <div>
                    <strong>Extras 신규 가입 대기 기간 면제 프로모션</strong>
                    <p>Bupa, NIB 등은 타사(HBF)에서 이동 시 일반치과, 도수치료 대기기간을 즉시 면제해주는 이벤트를 자주 진행하여 가입 장벽이 낮습니다.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 하단 영역: 상세 상품 비교 테이블 */}
          <div className="card table-section">
            <div className="card-header flex-between">
              <div className="flex-align-center gap-2">
                <Activity className="icon-title" size={20} />
                <h2>타 보험회사 상품 및 옵션 상세 비교 ({surveyAnswers.strategyChoice === 'silver' ? 'Silver 등급 업그레이드' : 'Bronze Plus 유지'} 기준)</h2>
              </div>
              <span className="table-badge">{evaluatedProducts.length}개 상품 대조군</span>
            </div>

            <div className="table-responsive">
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th>보험사 및 상품명</th>
                    <th>보장 등급 (Hospital / Extras)</th>
                    <th>월 기본 보험료 (세전)</th>
                    <th>정부 리베이트 적용 (세후)</th>
                    <th>현재 납부액 대비 차액</th>
                    <th>주요 과목 보장 한도 (인당 연간)</th>
                  </tr>
                </thead>
                <tbody>
                  {evaluatedProducts.map(product => {
                    const isCurrent = product.id === CURRENT_INSURANCE_ID;
                    const isExpanded = expandedProductId === product.id;
                    const matchScore = product.matchScore;

                    return (
                      <React.Fragment key={product.id}>
                        {/* 메인 행 */}
                        <tr 
                          className={`table-row-main ${isCurrent ? 'row-current' : ''}`}
                          onClick={() => setExpandedProductId(isExpanded ? null : product.id)}
                          style={{ cursor: 'pointer' }}
                        >
                          {/* 1. 보험사 및 로고 */}
                          <td>
                            <div className="provider-cell">
                              <div className="provider-logo-bg" style={{ borderLeftColor: product.providerColor }}>
                                <span className="provider-logo-text" style={{ color: product.providerColor }}>
                                  {product.provider}
                                </span>
                              </div>
                              <div className="product-names">
                                <span className="hospital-name">{product.hospitalName}</span>
                                <span className="extras-name">{product.extrasName}</span>
                              </div>
                              {isCurrent && <span className="current-label-badge">현재 가입 상품</span>}
                              {!isCurrent && (
                                <div className="match-score-badge-inline" style={{ 
                                  fontSize: '0.75rem', 
                                  color: matchScore >= 80 ? '#10B981' : matchScore >= 60 ? '#A855F7' : '#9CA3AF',
                                  marginTop: '4px',
                                  fontWeight: 'bold'
                                }}>
                                  적합도: {matchScore}점
                                </div>
                              )}
                            </div>
                          </td>

                          {/* 2. 보장 등급 */}
                          <td>
                            <div className="spec-badge-group">
                              <span className="spec-badge hospital">
                                Hospital: {product.hospitalLevel}
                              </span>
                              <span className="spec-badge extras">
                                Extras: {product.extrasLevel}
                              </span>
                              <span className="spec-badge excess">
                                Excess: ${product.excess}
                              </span>
                            </div>
                          </td>

                          {/* 3. 세전 보험료 */}
                          <td>
                            <span className="base-premium-price">${product.baseMonthlyPremium.toFixed(2)}</span>
                          </td>

                          {/* 4. 세후 보험료 */}
                          <td>
                            <span className="net-premium-price">${product.netPremium.toFixed(2)}</span>
                          </td>

                          {/* 5. 현재 대비 차액 */}
                          <td>
                            {isCurrent ? (
                              <span className="diff-badge current">기준</span>
                            ) : product.diffFromCurrent <= 0 ? (
                              <span className="diff-badge saving">
                                <TrendingDown size={14} className="mr-1" />
                                월 -${Math.abs(product.diffFromCurrent).toFixed(2)} 절약
                              </span>
                            ) : (
                              <span className="diff-badge warning">
                                월 +${Math.abs(product.diffFromCurrent).toFixed(2)} 추가
                              </span>
                            )}
                          </td>

                          {/* 6. 주요 Extras 한도 */}
                          <td>
                            <div className="limits-summary">
                              <div>일반치과: {product.extrasLimits.generalDental}</div>
                              {product.extrasLimits.majorDental !== '보장 안 됨' && (
                                <div className="text-gold">주요치과: {product.extrasLimits.majorDental}</div>
                              )}
                              <div>안과(Optical): {product.extrasLimits.optical}</div>
                              <div>물리치료: {product.extrasLimits.physio}</div>
                            </div>
                          </td>
                        </tr>

                        {/* 상세 아코디언 행 */}
                        {isExpanded && (
                          <tr className="table-row-detail animate-fade-in">
                            <td colSpan={6}>
                              <div className="detail-container">
                                <div className="detail-col">
                                  <div className="detail-title text-gold">
                                    <Sparkles size={14} className="mr-1" />
                                    <span>50대 후반 특화 장점 및 시니어 혜택</span>
                                  </div>
                                  <ul className="benefit-bullets">
                                    {product.seniorBenefits.map((benefit: string, idx: number) => (
                                      <li key={idx}>{benefit}</li>
                                    ))}
                                  </ul>
                                </div>
                                <div className="detail-col">
                                  <div className="detail-title text-emerald">
                                    <CheckCircle size={14} className="mr-1" />
                                    <span>현재 가입 상품(HBF) 대비 우위 요소</span>
                                  </div>
                                  <ul className="highlight-bullets">
                                    {product.highlights.map((hl: string, idx: number) => (
                                      <li key={idx}>{hl}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="table-footer-note">
              <Info size={14} />
              <span>위에 나열된 보험료는 2026년 기준 정부 리베이트({getRebateRate(profile.incomeTier, oldestAge).toFixed(3)}%) 및 LHC 0% 조건이 적용된 월 환산액이며, 보험사의 프로모션 주기 등에 따라 변동될 수 있습니다.</span>
            </div>
          </div>
        </div>
      )}

      {/* 푸터 */}
      <footer className="dashboard-footer">
        <p>© 2026 호주 개인의료보험 맞춤형 Selector 프로그램. South Penrith 가족 전용 솔루션.</p>
      </footer>
    </div>
  );
}
