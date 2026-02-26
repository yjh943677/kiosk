import type {
  DomainType,
  KioskStep,
  Mission,
  HesitationSignal,
} from "@/engine/types";

// ─── Action Types ─────────────────────────────────────────────────────────────

export type KioskActionType =
  | "START_MISSION"
  | "RETRY_MISSION"
  | "ENTER_STEP"
  | "BACK"
  | "SELECT_CATEGORY"
  | "SELECT_ITEM"
  | "SET_OPTION"
  | "ADD_TO_CART"
  | "UPDATE_CART_QUANTITY"
  | "REMOVE_CART_ITEM"
  | "GO_CART"
  | "PAY"
  | "RESET"
  | "MISCLICK"
  | "DETECT_HESITATION"
  | "CLEAR_ADAPTATION"
  | "SHOW_HINT";

// ─── Action Shapes ────────────────────────────────────────────────────────────

export type KioskAction =
  | { type: "START_MISSION"; domain: DomainType; mission: Mission }
  /** 같은 미션을 처음부터 다시 시작 */
  | { type: "RETRY_MISSION" }
  | { type: "ENTER_STEP"; step: KioskStep }
  | { type: "BACK" }
  | { type: "SELECT_CATEGORY"; categoryId: string }
  | { type: "SELECT_ITEM"; itemId: string }
  | { type: "SET_OPTION"; optionGroupId: string; choiceId: string }
  | { type: "ADD_TO_CART" }
  | { type: "UPDATE_CART_QUANTITY"; cartItemId: string; quantity: number }
  | { type: "REMOVE_CART_ITEM"; cartItemId: string }
  | { type: "GO_CART" }
  | { type: "PAY" }
  | { type: "RESET" }
  | { type: "MISCLICK" }
  | { type: "DETECT_HESITATION"; signal: HesitationSignal }
  | { type: "CLEAR_ADAPTATION" }
  /** 사용자가 도움말 버튼을 눌렀을 때 */
  | { type: "SHOW_HINT" };

// ─── Action Creators ──────────────────────────────────────────────────────────

export const Actions = {
  startMission: (domain: DomainType, mission: Mission): KioskAction => ({
    type: "START_MISSION",
    domain,
    mission,
  }),
  retryMission: (): KioskAction => ({ type: "RETRY_MISSION" }),
  enterStep: (step: KioskStep): KioskAction => ({ type: "ENTER_STEP", step }),
  back: (): KioskAction => ({ type: "BACK" }),
  selectCategory: (categoryId: string): KioskAction => ({
    type: "SELECT_CATEGORY",
    categoryId,
  }),
  selectItem: (itemId: string): KioskAction => ({
    type: "SELECT_ITEM",
    itemId,
  }),
  setOption: (optionGroupId: string, choiceId: string): KioskAction => ({
    type: "SET_OPTION",
    optionGroupId,
    choiceId,
  }),
  addToCart: (): KioskAction => ({ type: "ADD_TO_CART" }),
  updateCartQuantity: (cartItemId: string, quantity: number): KioskAction => ({
    type: "UPDATE_CART_QUANTITY",
    cartItemId,
    quantity,
  }),
  removeCartItem: (cartItemId: string): KioskAction => ({
    type: "REMOVE_CART_ITEM",
    cartItemId,
  }),
  goCart: (): KioskAction => ({ type: "GO_CART" }),
  pay: (): KioskAction => ({ type: "PAY" }),
  reset: (): KioskAction => ({ type: "RESET" }),
  misclick: (): KioskAction => ({ type: "MISCLICK" }),
  detectHesitation: (signal: HesitationSignal): KioskAction => ({
    type: "DETECT_HESITATION",
    signal,
  }),
  clearAdaptation: (): KioskAction => ({ type: "CLEAR_ADAPTATION" }),
  showHint: (): KioskAction => ({ type: "SHOW_HINT" }),
};
