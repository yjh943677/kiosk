import type {
  DomainType,
  KioskStep,
  Mission,
  CartItem,
  CartState,
  SelectedOptions,
  EventLog,
  HesitationSignal,
  AdaptiveUIState,
  MenuItem,
  MissionResult,
} from "@/engine/types";
import { KIOSK_STEP_ORDER } from "@/engine/types";
import { cafeMenu } from "@/domain/cafe";
import { restaurantMenu } from "@/domain/restaurant";
import { evaluateMission } from "@/engine/missionRules";
import type { KioskAction } from "./actions";

// ─── State ────────────────────────────────────────────────────────────────────

export interface KioskState {
  domain: DomainType | null;
  mission: Mission | null;
  step: KioskStep;
  phase: "MISSION_SELECT" | "KIOSK";

  selectedCategoryId: string | null;
  selectedItemId: string | null;
  selectedOptions: SelectedOptions;

  cart: CartState;

  eventLogs: EventLog[];
  activeHesitation: HesitationSignal | null;
  adaptation: AdaptiveUIState;

  lastActionAt: number;
  /** 미션 시작 타임스탬프 */
  startedAt: number;
  backCountInStep: number;
  misclickCountInStep: number;

  paymentCompleted: boolean;
  /** PAY 시 계산된 미션 판정 결과 */
  missionResult: MissionResult | null;
  /** 도움말 요청 표시 여부 (onRequest 정책) */
  hintVisible: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

let _logIdCounter = 0;
function makeLogId(): string {
  return `log-${Date.now()}-${++_logIdCounter}`;
}

let _cartIdCounter = 0;
function makeCartId(): string {
  return `cart-${Date.now()}-${++_cartIdCounter}`;
}

function getMenuItemById(
  domain: DomainType | null,
  itemId: string
): MenuItem | undefined {
  const menu = domain === "cafe" ? cafeMenu : restaurantMenu;
  for (const cat of menu) {
    const found = cat.items.find((i) => i.id === itemId);
    if (found) return found;
  }
  return undefined;
}

function calcExtraPrice(item: MenuItem, opts: SelectedOptions): number {
  return item.optionGroups.reduce((sum, group) => {
    const choiceId = opts[group.id] ?? group.defaultChoiceId;
    const choice = group.choices.find((c) => c.id === choiceId);
    return sum + (choice?.extraPrice ?? 0);
  }, 0);
}

function recalcCart(items: CartItem[]): CartState {
  return {
    items,
    totalQuantity: items.reduce((s, i) => s + i.quantity, 0),
    totalPrice: items.reduce((s, i) => s + i.totalPrice, 0),
  };
}

function defaultAdaptation(): AdaptiveUIState {
  return {
    showNextStepBanner: false,
    enlargeCTA: false,
    highlightCTA: false,
    bannerMessage: "",
  };
}

/**
 * step + 미션 컨텍스트를 반영한 힌트 문구.
 * mission.stepHints가 있으면 우선 사용, 없으면 기본 문구.
 */
function getHintMessage(step: KioskStep, mission: Mission | null): string {
  if (mission?.stepHints?.[step]) {
    return mission.stepHints[step]!;
  }
  const defaults: Partial<Record<KioskStep, string>> = {
    SELECT_CATEGORY: "카테고리를 선택해 주세요",
    SELECT_ITEM: "원하는 메뉴를 선택해 주세요",
    CONFIGURE_OPTIONS: "옵션을 선택한 뒤 '장바구니 담기'를 눌러 주세요",
    CART: "'결제하기' 버튼을 눌러 주세요",
    PAYMENT: "'결제 완료' 버튼을 눌러 주세요",
  };
  return defaults[step] ?? "";
}

function addLog(
  logs: EventLog[],
  type: EventLog["type"],
  step: KioskStep,
  metadata?: Record<string, unknown>
): EventLog[] {
  return [
    ...logs,
    { id: makeLogId(), type, step, ts: Date.now(), metadata },
  ];
}

// ─── Initial State ────────────────────────────────────────────────────────────

export const initialKioskState: KioskState = {
  domain: null,
  mission: null,
  step: "SELECT_CATEGORY",
  phase: "MISSION_SELECT",

  selectedCategoryId: null,
  selectedItemId: null,
  selectedOptions: {},

  cart: { items: [], totalQuantity: 0, totalPrice: 0 },

  eventLogs: [],
  activeHesitation: null,
  adaptation: defaultAdaptation(),

  lastActionAt: Date.now(),
  startedAt: Date.now(),
  backCountInStep: 0,
  misclickCountInStep: 0,

  paymentCompleted: false,
  missionResult: null,
  hintVisible: false,
};

// ─── Reducer ──────────────────────────────────────────────────────────────────

export function kioskReducer(
  state: KioskState,
  action: KioskAction
): KioskState {
  const now = Date.now();

  switch (action.type) {
    // ── 미션 시작 ──────────────────────────────────────────────────────────────
    case "START_MISSION": {
      const hintPolicy = action.mission.hintPolicy;
      // always 정책: 첫 step부터 배너 표시
      const initAdaptation =
        hintPolicy === "always"
          ? {
              showNextStepBanner: true,
              enlargeCTA: false,
              highlightCTA: false,
              bannerMessage: getHintMessage("SELECT_CATEGORY", action.mission),
            }
          : defaultAdaptation();

      return {
        ...initialKioskState,
        domain: action.domain,
        mission: action.mission,
        phase: "KIOSK",
        step: "SELECT_CATEGORY",
        lastActionAt: now,
        startedAt: now,
        adaptation: initAdaptation,
        missionResult: null,
        hintVisible: false,
        eventLogs: addLog([], "STEP_ENTER", "SELECT_CATEGORY", {
          missionId: action.mission.id,
        }),
      };
    }

    // ── 같은 미션 재도전 ───────────────────────────────────────────────────────
    case "RETRY_MISSION": {
      if (!state.mission || !state.domain) return state;
      // START_MISSION과 동일하게 처리
      const hintPolicy = state.mission.hintPolicy;
      const initAdaptation =
        hintPolicy === "always"
          ? {
              showNextStepBanner: true,
              enlargeCTA: false,
              highlightCTA: false,
              bannerMessage: getHintMessage("SELECT_CATEGORY", state.mission),
            }
          : defaultAdaptation();

      return {
        ...initialKioskState,
        domain: state.domain,
        mission: state.mission,
        phase: "KIOSK",
        step: "SELECT_CATEGORY",
        lastActionAt: now,
        startedAt: now,
        adaptation: initAdaptation,
        missionResult: null,
        hintVisible: false,
        eventLogs: addLog([], "STEP_ENTER", "SELECT_CATEGORY", {
          missionId: state.mission.id,
          isRetry: true,
        }),
      };
    }

    // ── 카테고리 선택 ──────────────────────────────────────────────────────────
    case "SELECT_CATEGORY": {
      const nextStep: KioskStep = "SELECT_ITEM";
      const adaptation =
        state.mission?.hintPolicy === "always"
          ? {
              showNextStepBanner: true,
              enlargeCTA: false,
              highlightCTA: false,
              bannerMessage: getHintMessage(nextStep, state.mission),
            }
          : defaultAdaptation();

      return {
        ...state,
        selectedCategoryId: action.categoryId,
        selectedItemId: null,
        selectedOptions: {},
        step: nextStep,
        lastActionAt: now,
        backCountInStep: 0,
        misclickCountInStep: 0,
        activeHesitation: null,
        hintVisible: false,
        adaptation,
        eventLogs: addLog(state.eventLogs, "CATEGORY_SELECT", "SELECT_CATEGORY", {
          categoryId: action.categoryId,
        }),
      };
    }

    // ── 아이템 선택 ────────────────────────────────────────────────────────────
    case "SELECT_ITEM": {
      const item = getMenuItemById(state.domain, action.itemId);
      const defaultOpts: SelectedOptions = {};
      item?.optionGroups.forEach((g) => {
        defaultOpts[g.id] = g.defaultChoiceId;
      });

      const nextStep: KioskStep = "CONFIGURE_OPTIONS";
      const adaptation =
        state.mission?.hintPolicy === "always"
          ? {
              showNextStepBanner: true,
              enlargeCTA: false,
              highlightCTA: false,
              bannerMessage: getHintMessage(nextStep, state.mission),
            }
          : defaultAdaptation();

      return {
        ...state,
        selectedItemId: action.itemId,
        selectedOptions: defaultOpts,
        step: nextStep,
        lastActionAt: now,
        backCountInStep: 0,
        misclickCountInStep: 0,
        activeHesitation: null,
        hintVisible: false,
        adaptation,
        eventLogs: addLog(state.eventLogs, "ITEM_SELECT", "SELECT_ITEM", {
          itemId: action.itemId,
        }),
      };
    }

    // ── 옵션 변경 ──────────────────────────────────────────────────────────────
    case "SET_OPTION": {
      return {
        ...state,
        selectedOptions: {
          ...state.selectedOptions,
          [action.optionGroupId]: action.choiceId,
        },
        lastActionAt: now,
        activeHesitation: null,
        adaptation:
          state.mission?.hintPolicy === "always"
            ? state.adaptation // always면 배너 유지
            : defaultAdaptation(),
        eventLogs: addLog(state.eventLogs, "OPTION_CHANGE", state.step, {
          optionGroupId: action.optionGroupId,
          choiceId: action.choiceId,
        }),
      };
    }

    // ── 장바구니 담기 ──────────────────────────────────────────────────────────
    case "ADD_TO_CART": {
      if (!state.selectedItemId || !state.domain) return state;

      const item = getMenuItemById(state.domain, state.selectedItemId);
      if (!item) return state;

      const extraPrice = calcExtraPrice(item, state.selectedOptions);
      const unitPrice = item.basePrice + extraPrice;

      const newCartItem: CartItem = {
        id: makeCartId(),
        menuItemId: item.id,
        name: item.name,
        basePrice: item.basePrice,
        selectedOptions: { ...state.selectedOptions },
        extraPrice,
        quantity: 1,
        unitPrice,
        totalPrice: unitPrice,
      };

      const updatedItems = [...state.cart.items, newCartItem];
      const nextStep: KioskStep = "CART";
      const adaptation =
        state.mission?.hintPolicy === "always"
          ? {
              showNextStepBanner: true,
              enlargeCTA: false,
              highlightCTA: false,
              bannerMessage: getHintMessage(nextStep, state.mission),
            }
          : defaultAdaptation();

      return {
        ...state,
        cart: recalcCart(updatedItems),
        step: nextStep,
        lastActionAt: now,
        backCountInStep: 0,
        misclickCountInStep: 0,
        activeHesitation: null,
        hintVisible: false,
        adaptation,
        eventLogs: addLog(state.eventLogs, "CART_ADD", state.step, {
          itemId: item.id,
          unitPrice,
          quantity: 1,
        }),
      };
    }

    // ── 장바구니 수량 변경 ─────────────────────────────────────────────────────
    case "UPDATE_CART_QUANTITY": {
      const updatedItems = state.cart.items.map((ci) => {
        if (ci.id !== action.cartItemId) return ci;
        const qty = Math.max(1, action.quantity);
        return { ...ci, quantity: qty, totalPrice: ci.unitPrice * qty };
      });

      return {
        ...state,
        cart: recalcCart(updatedItems),
        lastActionAt: now,
        activeHesitation: null,
        adaptation:
          state.mission?.hintPolicy === "always"
            ? state.adaptation
            : defaultAdaptation(),
        eventLogs: addLog(state.eventLogs, "CART_QUANTITY_CHANGE", state.step, {
          cartItemId: action.cartItemId,
          quantity: action.quantity,
        }),
      };
    }

    // ── 장바구니 아이템 삭제 ───────────────────────────────────────────────────
    case "REMOVE_CART_ITEM": {
      const updatedItems = state.cart.items.filter(
        (ci) => ci.id !== action.cartItemId
      );
      return {
        ...state,
        cart: recalcCart(updatedItems),
        lastActionAt: now,
        activeHesitation: null,
        adaptation:
          state.mission?.hintPolicy === "always"
            ? state.adaptation
            : defaultAdaptation(),
        eventLogs: addLog(state.eventLogs, "CART_REMOVE", state.step, {
          cartItemId: action.cartItemId,
        }),
      };
    }

    // ── 장바구니로 이동 ────────────────────────────────────────────────────────
    case "GO_CART": {
      const nextStep: KioskStep = "CART";
      const adaptation =
        state.mission?.hintPolicy === "always"
          ? {
              showNextStepBanner: true,
              enlargeCTA: false,
              highlightCTA: false,
              bannerMessage: getHintMessage(nextStep, state.mission),
            }
          : defaultAdaptation();

      return {
        ...state,
        step: nextStep,
        lastActionAt: now,
        backCountInStep: 0,
        misclickCountInStep: 0,
        activeHesitation: null,
        hintVisible: false,
        adaptation,
        eventLogs: addLog(state.eventLogs, "STEP_ENTER", "CART"),
      };
    }

    // ── 결제 ───────────────────────────────────────────────────────────────────
    case "PAY": {
      // 미션 성공 판정
      let missionResult: MissionResult | null = null;
      if (state.mission) {
        missionResult = evaluateMission(
          state.cart,
          state.mission.successRules,
          "DONE",
          state.startedAt
        );
      }

      const logs = addLog(state.eventLogs, "PAYMENT_COMPLETE", "PAYMENT", {
        totalPrice: state.cart.totalPrice,
      });
      const finalLogs = missionResult
        ? addLog(
            logs,
            missionResult.success ? "MISSION_SUCCESS" : "MISSION_FAIL",
            "PAYMENT",
            { success: missionResult.success }
          )
        : logs;

      return {
        ...state,
        step: "DONE",
        paymentCompleted: true,
        missionResult,
        lastActionAt: now,
        backCountInStep: 0,
        misclickCountInStep: 0,
        activeHesitation: null,
        adaptation: defaultAdaptation(),
        hintVisible: false,
        eventLogs: finalLogs,
      };
    }

    // ── 뒤로가기 ───────────────────────────────────────────────────────────────
    case "BACK": {
      const currentIdx = KIOSK_STEP_ORDER.indexOf(state.step);
      if (currentIdx <= 0) return state;

      const prevStep = KIOSK_STEP_ORDER[currentIdx - 1];
      const newBackCount = state.backCountInStep + 1;

      let newAdaptation = state.adaptation;
      let newHesitation = state.activeHesitation;
      let logs = addLog(state.eventLogs, "STEP_BACK", state.step, {
        from: state.step,
        to: prevStep,
      });

      // back 2회 이상 → hesitation (onRequest 정책 제외)
      if (
        newBackCount >= 2 &&
        !state.activeHesitation &&
        state.mission?.hintPolicy !== "onRequest"
      ) {
        const signal: HesitationSignal = {
          type: "BACK_REPEAT",
          step: state.step,
          detectedAt: now,
          details: { backCount: newBackCount },
        };
        newHesitation = signal;
        newAdaptation = {
          showNextStepBanner: true,
          enlargeCTA: true,
          highlightCTA: true,
          bannerMessage: getHintMessage(prevStep, state.mission),
        };
        logs = addLog(logs, "HINT_SHOWN", state.step, {
          hesitationType: "BACK_REPEAT",
        });
      }

      // always 정책이면 배너 유지
      if (state.mission?.hintPolicy === "always" && !newHesitation) {
        newAdaptation = {
          showNextStepBanner: true,
          enlargeCTA: false,
          highlightCTA: false,
          bannerMessage: getHintMessage(prevStep, state.mission),
        };
      }

      return {
        ...state,
        step: prevStep,
        lastActionAt: now,
        backCountInStep: newBackCount,
        misclickCountInStep: 0,
        activeHesitation: newHesitation,
        hintVisible: false,
        adaptation: newAdaptation,
        eventLogs: logs,
      };
    }

    // ── 리셋 (미션 선택으로) ───────────────────────────────────────────────────
    case "RESET": {
      return {
        ...initialKioskState,
        domain: state.domain,
        phase: "MISSION_SELECT",
        lastActionAt: now,
      };
    }

    // ── 미스클릭 ───────────────────────────────────────────────────────────────
    case "MISCLICK": {
      const newMisclickCount = state.misclickCountInStep + 1;
      let newAdaptation = state.adaptation;
      let newHesitation = state.activeHesitation;
      let logs = addLog(state.eventLogs, "MISCLICK", state.step, {
        count: newMisclickCount,
      });

      // 3회 이상 → hesitation (onRequest 정책 제외)
      if (
        newMisclickCount >= 3 &&
        !state.activeHesitation &&
        state.mission?.hintPolicy !== "onRequest"
      ) {
        const signal: HesitationSignal = {
          type: "MISCLICK_BURST",
          step: state.step,
          detectedAt: now,
          details: { misclickCount: newMisclickCount },
        };
        newHesitation = signal;
        newAdaptation = {
          showNextStepBanner: true,
          enlargeCTA: true,
          highlightCTA: true,
          bannerMessage: getHintMessage(state.step, state.mission),
        };
        logs = addLog(logs, "HINT_SHOWN", state.step, {
          hesitationType: "MISCLICK_BURST",
        });
      }

      return {
        ...state,
        misclickCountInStep: newMisclickCount,
        activeHesitation: newHesitation,
        adaptation: newAdaptation,
        eventLogs: logs,
      };
    }

    // ── 멈칫 감지(타이머 기반) ─────────────────────────────────────────────────
    case "DETECT_HESITATION": {
      if (state.activeHesitation) return state;

      const adaptation: AdaptiveUIState = {
        showNextStepBanner: true,
        enlargeCTA: true,
        highlightCTA: true,
        bannerMessage: getHintMessage(state.step, state.mission),
      };

      return {
        ...state,
        activeHesitation: action.signal,
        adaptation,
        eventLogs: addLog(state.eventLogs, "HINT_SHOWN", state.step, {
          hesitationType: action.signal.type,
        }),
      };
    }

    // ── 적응 UI 해제 ───────────────────────────────────────────────────────────
    case "CLEAR_ADAPTATION": {
      // always 정책이면 배너는 유지하되 강조만 해제
      if (state.mission?.hintPolicy === "always") {
        return {
          ...state,
          activeHesitation: null,
          hintVisible: false,
          adaptation: {
            showNextStepBanner: true,
            enlargeCTA: false,
            highlightCTA: false,
            bannerMessage: getHintMessage(state.step, state.mission),
          },
        };
      }
      return {
        ...state,
        activeHesitation: null,
        hintVisible: false,
        adaptation: defaultAdaptation(),
      };
    }

    // ── 도움말 버튼 (onRequest 정책) ───────────────────────────────────────────
    case "SHOW_HINT": {
      const message = getHintMessage(state.step, state.mission);
      return {
        ...state,
        hintVisible: true,
        adaptation: {
          showNextStepBanner: true,
          enlargeCTA: false,
          highlightCTA: false,
          bannerMessage: message,
        },
        eventLogs: addLog(state.eventLogs, "HINT_SHOWN", state.step, {
          trigger: "user_request",
        }),
      };
    }

    // ── ENTER_STEP ─────────────────────────────────────────────────────────────
    case "ENTER_STEP": {
      const adaptation =
        state.mission?.hintPolicy === "always"
          ? {
              showNextStepBanner: true,
              enlargeCTA: false,
              highlightCTA: false,
              bannerMessage: getHintMessage(action.step, state.mission),
            }
          : defaultAdaptation();

      return {
        ...state,
        step: action.step,
        lastActionAt: now,
        backCountInStep: 0,
        misclickCountInStep: 0,
        activeHesitation: null,
        hintVisible: false,
        adaptation,
        eventLogs: addLog(state.eventLogs, "STEP_ENTER", action.step),
      };
    }

    default:
      return state;
  }
}
