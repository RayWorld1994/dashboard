import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "./index";

// Pre-typed versions of the standard Redux hooks.
// Use these instead of the raw useDispatch / useSelector everywhere.
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector = <T>(selector: (state: RootState) => T): T =>
  useSelector(selector);
