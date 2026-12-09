import { useCallback, useEffect, useReducer } from "react";
import { useSearchParams } from "react-router-dom";
import { isPresetId, PRESETS, type AssetId, type PresetId } from "../data/assets.ts";
import { advanceMonth, buildRecap, initState, setAllocation, type SimState } from "../lib/simulate.ts";
import { loadSim, saveRecap, saveSim } from "../lib/storage.ts";

type Action =
  | { type: "advance" }
  | { type: "setAllocation"; id: AssetId; value: number }
  | { type: "applyPreset"; preset: PresetId }
  | { type: "reset"; preset?: PresetId };

function reducer(state: SimState, action: Action): SimState {
  switch (action.type) {
    case "advance":
      return advanceMonth(state);
    case "setAllocation":
      return { ...state, allocation: setAllocation(state.allocation, action.id, action.value) };
    case "applyPreset":
      return { ...state, allocation: { ...PRESETS[action.preset].allocation } };
    case "reset":
      return initState(action.preset);
  }
}

export function useSimulation() {
  const [searchParams, setSearchParams] = useSearchParams();
  const presetParam = searchParams.get("preset");
  const requested = isPresetId(presetParam) ? presetParam : null;

  const [state, dispatch] = useReducer(reducer, requested, (preset) => {
    const saved = loadSim(initState());
    return preset && saved.month === 0 ? initState(preset) : saved;
  });

  /** A deep-linked preset on a run already in progress waits for the user to confirm a reset. */
  const pendingPreset = requested && state.month > 0 ? requested : null;

  const clearPresetParam = useCallback(() => {
    setSearchParams(
      (params) => {
        params.delete("preset");
        return params;
      },
      { replace: true },
    );
  }, [setSearchParams]);

  useEffect(() => {
    if (presetParam !== null && pendingPreset === null) clearPresetParam();
  }, [presetParam, pendingPreset, clearPresetParam]);

  useEffect(() => {
    saveSim(state);
    saveRecap(buildRecap(state));
  }, [state]);

  return {
    state,
    pendingPreset,
    advance: () => dispatch({ type: "advance" }),
    changeAllocation: (id: AssetId, value: number) => dispatch({ type: "setAllocation", id, value }),
    applyPreset: (preset: PresetId) => dispatch({ type: "applyPreset", preset }),
    reset: (preset?: PresetId) => dispatch({ type: "reset", preset }),
    acceptPendingPreset: () => {
      if (pendingPreset) dispatch({ type: "reset", preset: pendingPreset });
      clearPresetParam();
    },
    dismissPendingPreset: clearPresetParam,
  };
}
