export interface InsuranceProduct {
  id: string;
  provider: string;
  providerColor: string; // 브랜드 대표 색상 (UI 디자인용)
  hospitalName: string;
  extrasName: string;
  hospitalLevel: 'Bronze Plus' | 'Silver';
  extrasLevel: string;
  baseMonthlyPremium: number; // 세전 월 기본 보험료 (가족형, LHC 0% 기준)
  excess: number; // 본인 부담금 (기본 $750)
  extrasRefundRate: number; // 환급율 (50%)
  extrasLimits: {
    generalDental: string; // 일반 치과 한도
    majorDental: string;   // 주요 치과(크라운 등) 한도
    optical: string;       // 안과 한도
    physio: string;        // 물리치료 한도
    chiro: string;         // 척추교정 한도
  };
  seniorBenefits: string[]; // 50대 후반/시니어를 위한 특별 혜택 및 프로그램
  highlights: string[];     // 현재 상품(HBF) 대비 우위 요소
}

export const CURRENT_INSURANCE_ID = 'hbf-current';

export const insuranceProducts: InsuranceProduct[] = [
  // ==================== BRONZE PLUS PRODUCTS ====================
  {
    id: 'hbf-current',
    provider: 'HBF',
    providerColor: '#005CA9',
    hospitalName: 'Bronze Hospital Plus',
    extrasName: 'Flex 50',
    hospitalLevel: 'Bronze Plus',
    extrasLevel: 'Flex 50',
    baseMonthlyPremium: 396.02, // 세후 $298.57 (리베이트 24.608% 적용 시)
    excess: 750,
    extrasRefundRate: 50,
    extrasLimits: {
      generalDental: '$800 (토탈 한도 공유)',
      majorDental: '보장 안 됨 (Flex 50 기본 사양)',
      optical: '$200',
      physio: '$400 (토탈 한도 공유)',
      chiro: '$300'
    },
    seniorBenefits: [
      'HBF 제휴 치과 이용 시 추가 할인 혜택',
      '서호주(WA) 기반의 대표 비영리 보험사로 신뢰성 높음'
    ],
    highlights: [
      '현재 가입 중인 기준 상품입니다.'
    ]
  },
  {
    id: 'medibank-bronze-plus',
    provider: 'Medibank',
    providerColor: '#E11B22',
    hospitalName: 'Bronze Plus Progress Hospital',
    extrasName: 'Growing Extras 50',
    hospitalLevel: 'Bronze Plus',
    extrasLevel: 'Extras 50',
    baseMonthlyPremium: 382.40,
    excess: 750,
    extrasRefundRate: 50,
    extrasLimits: {
      generalDental: '$600 (장기 유지 시 매년 $50 증가)',
      majorDental: '보장 안 됨',
      optical: '$200',
      physio: '$350',
      chiro: '$250'
    },
    seniorBenefits: [
      'Live Better 웰니스 앱 연동: 걷기, 건강 퀴즈 등으로 연간 최대 $400 상당 리워드 적립 가능 (50대 웰빙 관리에 유용)',
      'Medibank 제휴 치과 이용 시 연 1회 무료 스케일링 및 구강 검진 (No Gap)',
      '24시간 언제든 이용 가능한 전문 간호사 전화 보건 상담 서비스 제공'
    ],
    highlights: [
      'HBF 대비 월 약 $10.27 (세후 약 $7.74) 절감 가능',
      '풍부한 멤버십 리워드(식료품, 헬스장 등 할인)와 디지털 헬스 케어 연동 강점',
      '제휴 치과 이용 시 스케일링 본인부담금 0원 ($0 Out-of-pocket)'
    ]
  },
  {
    id: 'bupa-bronze-plus',
    provider: 'Bupa',
    providerColor: '#0079C1',
    hospitalName: 'Bronze Plus Simple Hospital',
    extrasName: 'Your Choice Extras 50',
    hospitalLevel: 'Bronze Plus',
    excess: 750,
    extrasLevel: 'Extras 50',
    baseMonthlyPremium: 389.50,
    extrasRefundRate: 50,
    extrasLimits: {
      generalDental: '$700',
      majorDental: '보장 안 됨',
      optical: '$220',
      physio: '$400',
      chiro: '$300'
    },
    seniorBenefits: [
      'Bupa Plus 멤버십: 안경 구매, 건강 검진, 제휴 여행사 및 쇼핑몰 특별 할인',
      '만 50세 이상을 위한 무릎/고관절염 비수술적 재활 프로그램 지원',
      '가입 이벤트: 신규 가입 시 2개월 및 6개월 대기 기간(Extras 일반 치료) 면제 혜택 자주 제공'
    ],
    highlights: [
      'HBF 대비 안과(Optical) 보장 한도가 인당 $20 더 높음',
      '골관절염 등 50대 후반에 우려되는 만성 관절 질환의 비수술적 치료 지원 프로그램 우수',
      'Bupa 제휴 안경원(Specsavers 등) 이용 시 무료 안경 안경 프레임 제공 혜택'
    ]
  },
  {
    id: 'hcf-bronze-plus',
    provider: 'HCF',
    providerColor: '#00ADEE',
    hospitalName: 'Bronze Plus Hospital',
    extrasName: 'Starter Extras 50',
    hospitalLevel: 'Bronze Plus',
    excess: 750,
    extrasLevel: 'Extras 50',
    baseMonthlyPremium: 374.80,
    extrasRefundRate: 50,
    extrasLimits: {
      generalDental: '$750',
      majorDental: '보장 안 됨',
      optical: '$200',
      physio: '$380',
      chiro: '$300'
    },
    seniorBenefits: [
      '호주 최대 비영리(Non-profit) 보험사로 이윤 환원율이 높아 가장 보험료 인상률이 낮음',
      'HCF 제휴 치과/안과/물리치료 이용 시 전액 환급 (More for Teeth & More for Eyes)',
      '50대 후반 만성 질환 예방을 위한 무료 심장 건강 진단 및 맞춤형 건강 코칭 프로그램 제공'
    ],
    highlights: [
      '현재 HBF 대비 월 약 $21.22 (세후 약 $16.00) 절약으로 비용 가성비 가장 뛰어남',
      'HCF 제휴 네트워크 이용 시 본인부담금 없이 100% 보장되는 범위가 넓음',
      '비영리 구조 특성상 장기 유지 시 보험료 상승 폭이 상대적으로 안정적'
    ]
  },
  {
    id: 'nib-bronze-plus',
    provider: 'NIB',
    providerColor: '#7DBA26',
    hospitalName: 'Bronze Hospital Plus',
    extrasName: 'Core Extras 50',
    hospitalLevel: 'Bronze Plus',
    excess: 750,
    extrasLevel: 'Extras 50',
    baseMonthlyPremium: 392.10,
    extrasRefundRate: 50,
    extrasLimits: {
      generalDental: '$650',
      majorDental: '보장 안 됨',
      optical: '$210',
      physio: '$350',
      chiro: '$250'
    },
    seniorBenefits: [
      'nib Rewards 프로그램: Woolworths/Coles 등 주요 마트 기프트카드 4~5% 상시 할인 구매 가능 (실생활 생활비 절약에 기여)',
      '50대 후반 피부 건강 관리를 위한 무료 피부암 진단(Skin Check) 지원 프로그램 제공',
      '클릭 몇 번으로 즉시 청구 및 승인이 가능한 모바일 앱의 최상위 편리성'
    ],
    highlights: [
      '기본 보험료는 HBF와 유사하나, nib Rewards 쇼핑 할인을 적극 활용할 경우 실제 체감 절약 효과가 큼',
      '피부암 자가 진단 및 전문 클리닉 제휴 혜택으로 50대 피부 건강 예방 검진에 특화'
    ]
  },
  {
    id: 'aia-bronze-plus',
    provider: 'AIA Health',
    providerColor: '#D11242',
    hospitalName: 'Bronze Plus Hospital',
    extrasName: 'AIA Extras 50',
    hospitalLevel: 'Bronze Plus',
    excess: 750,
    extrasLevel: 'Extras 50',
    baseMonthlyPremium: 388.20,
    extrasRefundRate: 50,
    extrasLimits: {
      generalDental: '$700',
      majorDental: '보장 안 됨',
      optical: '$200',
      physio: '$360',
      chiro: '$300'
    },
    seniorBenefits: [
      'AIA Vitality 프로그램 가입 가능: 매주 걷기 목표 달성 시 $5 기프트카드 증정 및 스마트워치 구매 페이백',
      'Vitality 등급(Bronze -> Silver -> Gold -> Platinum) 상승 시 최대 10% 추가 보험료 할인 제공 (50대 활동적인 가입자에게 보험료 누적 할인 혜택 제공)',
      '독감 예방 주사 연 1회 100% 환급'
    ],
    highlights: [
      '가족 구성원이 주간 건강 걷기 챌린지를 활발히 수행하면 연간 약 $260 이상의 기프트카드 리워드 획득 가능',
      '연간 건강 활동 유지 시 장기적으로 보험료 자체를 최대 10%까지 추가 할인받아 경제적임'
    ]
  },

  // ==================== SILVER PRODUCTS (UPGRADE PLANS) ====================
  {
    id: 'medibank-silver',
    provider: 'Medibank',
    providerColor: '#E11B22',
    hospitalName: 'Silver Everyday Hospital',
    extrasName: 'Growing Extras 50',
    hospitalLevel: 'Silver',
    extrasLevel: 'Extras 50',
    baseMonthlyPremium: 528.30, // 세전 가격 (Silver 등급)
    excess: 750,
    extrasRefundRate: 50,
    extrasLimits: {
      generalDental: '$600 (장기 유지 시 매년 $50 증가)',
      majorDental: '보장 안 됨 (Silver 패키지 사양)',
      optical: '$200',
      physio: '$350',
      chiro: '$250'
    },
    seniorBenefits: [
      '**심장 및 혈관 계통(Heart and vascular) 치료 사립병원 100% 보장**',
      'Live Better 웰니스 리워드 연동: 건강 활동 적립으로 연 최대 $400 상품권 획득',
      '24시간 전문 간호사 핫라인으로 심장 수술 후 자가 관리 요령 및 약물 복용 상담 가능'
    ],
    highlights: [
      '심혈관계 질환(우회술 후 정기 추적 관찰, 혈관 계통 입원)을 사립병원에서 집중 안심 보장',
      '정기 대장 내시경 검사도 대기 기간 면제(Portability)로 즉시 100% 승계 보장'
    ]
  },
  {
    id: 'bupa-silver',
    provider: 'Bupa',
    providerColor: '#0079C1',
    hospitalName: 'Silver Simple Hospital',
    extrasName: 'Your Choice Extras 50',
    hospitalLevel: 'Silver',
    excess: 750,
    extrasLevel: 'Extras 50',
    baseMonthlyPremium: 539.10,
    extrasRefundRate: 50,
    extrasLimits: {
      generalDental: '$700',
      majorDental: '보장 안 됨',
      optical: '$220',
      physio: '$400',
      chiro: '$300'
    },
    seniorBenefits: [
      '**심장 및 혈관 계통 사립병원 보장 포함**',
      'Bupa Plus 시니어 여행 및 보청기 특별 제휴 할인 혜택',
      '심장 수술 후 심혈관 재활 전문 클리닉 입원 및 외래 프로그램 지원'
    ],
    highlights: [
      '수술 후 비수술적 심장 재활(Cardiovascular rehab) 프로그램 가용한 웰니스 서포트 강점',
      '안과 한도 $220로 대조군 중 가장 넉넉함'
    ]
  },
  {
    id: 'hcf-silver',
    provider: 'HCF',
    providerColor: '#00ADEE',
    hospitalName: 'Silver Hospital',
    extrasName: 'Starter Extras 50',
    hospitalLevel: 'Silver',
    excess: 750,
    extrasLevel: 'Extras 50',
    baseMonthlyPremium: 512.40,
    extrasRefundRate: 50,
    extrasLimits: {
      generalDental: '$750',
      majorDental: '보장 안 됨',
      optical: '$200',
      physio: '$380',
      chiro: '$300'
    },
    seniorBenefits: [
      '**심장/혈관 질환 사립병원 입원 보장 포함**',
      'HCF More for Muscles 프로그램을 통해 심장 및 관절 물리치료 비용 No Gap 전액 환급',
      '비영리 구조로 Silver 등급 대조군 중 보험료가 가장 경제적'
    ],
    highlights: [
      '타사 Silver 대비 월 약 $15 ~ $27 절감할 수 있는 최적의 Silver 가성비',
      '비영리 보험사 특성상의 꼼꼼하고 빠른 보험금 지급 및 청구 승인'
    ]
  },
  {
    id: 'nib-silver',
    provider: 'NIB',
    providerColor: '#7DBA26',
    hospitalName: 'Silver Hospital',
    extrasName: 'Core Extras 50',
    hospitalLevel: 'Silver',
    excess: 750,
    extrasLevel: 'Extras 50',
    baseMonthlyPremium: 541.20,
    extrasRefundRate: 50,
    extrasLimits: {
      generalDental: '$650',
      majorDental: '보장 안 됨',
      optical: '$210',
      physio: '$350',
      chiro: '$250'
    },
    seniorBenefits: [
      '**심장 및 혈관 보장 포함**',
      'Woolworths/Coles 마트 상시 할인 기프트카드(4~5% 할인) 제공으로 고액 Silver 보험료의 일부 생활비 상쇄',
      '심혈관 환자를 위한 만성 질환 관리 예방 웰빙 프로그램 무료 가입'
    ],
    highlights: [
      '앱을 통한 신속한 청구로 심장 관련 정기 진료 및 외래 Extras 환급 편의성 최고 수준'
    ]
  },
  {
    id: 'aia-silver',
    provider: 'AIA Health',
    providerColor: '#D11242',
    hospitalName: 'Silver Hospital',
    extrasName: 'AIA Extras 50',
    hospitalLevel: 'Silver',
    excess: 750,
    extrasLevel: 'Extras 50',
    baseMonthlyPremium: 532.50,
    extrasRefundRate: 50,
    extrasLimits: {
      generalDental: '$700',
      majorDental: '보장 안 됨',
      optical: '$200',
      physio: '$360',
      chiro: '$300'
    },
    seniorBenefits: [
      '**심장 및 혈관 계통 보장 및 척추 수술 보장 포함**',
      'AIA Vitality 연동으로 걷기 성취에 따라 Silver 등급 보험료를 매년 최대 10% 추가 할인 제공',
      '정기적인 심장 혈관 추적 정밀 초음파 검사 비용 일부 환급 혜택'
    ],
    highlights: [
      'Vitality 챌린지를 적극 수행할 경우 Silver 등급의 큰 비용 부담을 주간 리워드와 누적 할인으로 크게 감쇄 가능'
    ]
  }
];
