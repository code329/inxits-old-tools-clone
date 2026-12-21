import React, { useReducer } from "react";
import UiContext from "./ui.context";

// Initial UI state values for sidebar visibility and menu selection.
const INITIAL_STATE = {
  sidebarOpen: false,
  parentId: 0,
  childId: 0,
};

// Reducer manages UI state changes triggered by dispatched actions.
// Supported actions:
// - TOGGLE_SIDEBAR: toggles the sidebar open/closed state.
// - MENU_SIDEBAR: updates the currently selected sidebar menu parent and child IDs.
function reducer(state: any, action: any) {
  switch (action.type) {
    case "TOGGLE_SIDEBAR":
      return {
        ...state,
        sidebarOpen: !state.sidebarOpen,
      };

    case "MENU_SIDEBAR":
      return {
        ...state,
        parentId: action.parentId,
        childId: action.childId,
      };
    default:
      return state;
  }
}

// UI context provider wraps application children and exposes UI state and dispatcher.
export const UiProvider = ({ children }: any) => {
  const [uiState, uiDispatch] = useReducer(reducer, INITIAL_STATE);

  return (
    <UiContext.Provider value={{ uiState, uiDispatch }}>
      {children}
    </UiContext.Provider>
  );
};
