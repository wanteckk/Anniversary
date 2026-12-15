export const initialBoardingState = Object.freeze({ girl: "waiting", boy: "waiting" });

export function boardTraveler(state, traveler) {
  return { ...state, [traveler]: "boarded" };
}

export function areBothBoarded(state) {
  return state.girl === "boarded" && state.boy === "boarded";
}
