"use client";

import { createContext, useContext } from "react";

interface RoleBasePath {
  basePath: string;
  supportPath: string;
}

const RoleBasePathContext = createContext<RoleBasePath>({
  basePath: "/renter",
  supportPath: "/renter/support",
});

export function RoleBasePathProvider({
  basePath,
  supportPath,
  children,
}: RoleBasePath & { children: React.ReactNode }) {
  return (
    <RoleBasePathContext.Provider value={{ basePath, supportPath }}>
      {children}
    </RoleBasePathContext.Provider>
  );
}

export function useRoleBasePath() {
  return useContext(RoleBasePathContext);
}
