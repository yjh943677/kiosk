// ─── Domain ───────────────────────────────────────────────────────────────────

export type DomainType = "cafe" | "restaurant";

// ─── Kiosk Step ───────────────────────────────────────────────────────────────

export type KioskStep =
  | "SELECT_CATEGORY"
  | "SELECT_ITEM"
  | "CONFIGURE_OPTIONS"
  | "CART"
  | "PAYMENT"
  | "DONE";

export const KIOSK_STEP_ORDER: KioskStep[] = [
  "SELECT_CATEGORY",
  "SELECT_ITEM",
  "CONFIGURE_OPTIONS",
  "CART",
  "PAYMENT",
  "DONE",
];

export const KIOSK_STEP_LABEL: Record<KioskStep, string> = {
  SELECT_CATEGORY: "카테고리 선택",
  SELECT_ITEM: "메뉴 선택",
  CONFIGURE_OPTIONS: "옵션 선택",
  CART: "장바구니",
  PAYMENT: "결제",
  DONE: "완료",
};

// ─── Menu ─────────────────────────────────────────────────────────────────────

export interface OptionChoice {
  id: string;
  label: string;
  /** 기본 가격 대비 추가 금액 (원) */
  extraPrice: number;
}

export interface OptionGroup {
  id: string;
  label: string;
  /** 단일 선택 여부 */
  required: boolean;
  choices: OptionChoice[];
  defaultChoiceId: string;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  basePrice: number;
  imageEmoji: string;
  optionGroups: OptionGroup[];
}

export interface MenuCategory {
  id: string;
  label: string;
  items: MenuItem[];
}

// ─── Cart ─────────────────────────────────────────────────────────────────────

/** 선택된 옵션: { [optionGroupId]: choiceId } */
export type SelectedOptions = Record<string, string>;

export interface CartItem {
  id: string;
  menuItemId: string;
  name: string;
  basePrice: number;
  selectedOptions: SelectedOptions;
  extraPrice: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface CartState {
  items: CartItem[];
  totalQuantity: number;
  totalPrice: number;
}

// ─── Mission Success Rules (데이터 기반) ──────────────────────────────────────

/**
 * 필수 아이템 조건 하나.
 * - itemId: 담겨야 하는 메뉴 아이템 ID
 * - minQuantity: 최소 수량 (기본 1)
 * - requiredOptions: { [optionGroupId]: choiceId } — 반드시 이 옵션이어야 함
 * - allowedOptionValues: { [optionGroupId]: choiceId[] } — 허용되는 옵션 목록(비어 있으면 무관)
 */
export interface RequiredItemRule {
  itemId: string;
  minQuantity: number;
  requiredOptions?: SelectedOptions;
  allowedOptionValues?: Record<string, string[]>;
}

/**
 * 데이터 기반 미션 성공 규칙.
 * 함수형 콜백 없이 순수 데이터로 판정.
 */
export interface MissionSuccessRules {
  /** 반드시 장바구니에 있어야 하는 아이템 목록 */
  requiredItems: RequiredItemRule[];
  /** 필수 아이템 외 추가 담기 허용 개수 (0 = 추가 불가) */
  maxExtraItems: number;
  /** 이 step까지 도달해야 성공 (기본 "DONE") */
  mustReachStep: KioskStep;
  /** 장바구니에 있으면 안 되는 아이템 ID 목록 */
  forbiddenItems?: string[];
}

// ─── Mission ──────────────────────────────────────────────────────────────────

export type HintPolicy = "always" | "onHesitation" | "onRequest";

export interface MissionGoal {
  description: string;
  targetItemId?: string;
  targetOptions?: SelectedOptions;
  targetQuantity?: number;
}

/**
 * step별 진행 제약 조건.
 * 해당 step에서 허용되지 않는 선택을 하면 MISCLICK으로 기록하고 안내 문구를 표시.
 */
export interface StepConstraints {
  SELECT_CATEGORY?: {
    /** 이 step에서 선택 가능한 카테고리 ID 목록 */
    allowedCategoryIds: string[];
    /** 허용되지 않은 카테고리 클릭 시 표시할 안내 문구 */
    errorMessage: string;
  };
}

export interface Mission {
  id: string;
  domain: DomainType;
  title: string;
  description: string;
  hintPolicy: HintPolicy;
  goal: MissionGoal;
  /** step별 힌트 문구 (hintPolicy 적용 시 사용) */
  stepHints?: Partial<Record<KioskStep, string>>;
  /** step별 진행 제약 조건 (잘못된 선택 방지) */
  stepConstraints?: StepConstraints;
  successRules: MissionSuccessRules;
}

// ─── Mission Result ───────────────────────────────────────────────────────────

export interface MissionFailReason {
  /** 판정 실패 코드 */
  code:
    | "MISSING_ITEM"
    | "WRONG_OPTION"
    | "INSUFFICIENT_QUANTITY"
    | "FORBIDDEN_ITEM"
    | "EXTRA_ITEMS_EXCEEDED"
    | "STEP_NOT_REACHED";
  /** 사용자에게 보여줄 학습형 메시지 */
  message: string;
  /** 관련 아이템/옵션 ID */
  relatedId?: string;
}

export interface MissionResult {
  success: boolean;
  reasons: MissionFailReason[];
  startedAt: number;
  completedAt: number;
  durationMs: number;
}

// ─── Event Log ────────────────────────────────────────────────────────────────

export type EventType =
  | "STEP_ENTER"
  | "STEP_BACK"
  | "CATEGORY_SELECT"
  | "ITEM_SELECT"
  | "OPTION_CHANGE"
  | "CART_ADD"
  | "CART_REMOVE"
  | "CART_QUANTITY_CHANGE"
  | "PAYMENT_COMPLETE"
  | "MISCLICK"
  | "HINT_SHOWN"
  | "MISSION_SUCCESS"
  | "MISSION_FAIL";

export interface EventLog {
  id: string;
  type: EventType;
  step: KioskStep;
  ts: number;
  metadata?: Record<string, unknown>;
}

// ─── Hesitation ───────────────────────────────────────────────────────────────

export type HesitationType =
  | "IDLE_TIMEOUT"
  | "BACK_REPEAT"
  | "MISCLICK_BURST";

export interface HesitationSignal {
  type: HesitationType;
  step: KioskStep;
  detectedAt: number;
  details?: Record<string, unknown>;
}

// ─── Adaptive UI State ────────────────────────────────────────────────────────

export interface AdaptiveUIState {
  showNextStepBanner: boolean;
  enlargeCTA: boolean;
  highlightCTA: boolean;
  bannerMessage: string;
}
