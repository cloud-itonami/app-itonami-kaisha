import { createContext, useContext } from "react";
import type { KaishaDevice } from "../osdk/device.ts";

/** The on-device OSDK host, when the encrypted store is open. Null in offline-only mode. */
export interface DeviceCtx { device: KaishaDevice | null; brokerAvailable: boolean }
export const DeviceContext = createContext<DeviceCtx>({ device: null, brokerAvailable: false });
export const useDevice = () => useContext(DeviceContext);
