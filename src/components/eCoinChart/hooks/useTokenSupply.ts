"use client";

import { useEffect, useState } from "react";
import { pancakeService } from "../services/pancake.service";
import { ECOIN_TOKEN_ADDRESS } from "../constants";

export function useTokenSupply(): number {
  const [supply, setSupply] = useState<number>(0);

  useEffect(() => {
    let active = true;

    async function fetchSupply() {
      const total = await pancakeService.getTokenSupply(ECOIN_TOKEN_ADDRESS);
      if (active && total > 0) {
        setSupply(total);
      }
    }

    void fetchSupply();
    return () => {
      active = false;
    };
  }, []);

  return supply;
}