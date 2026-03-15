import { Router, type Request, type Response } from "express";
import { queryThreatModel } from "../lib/claude.js";
import { verifyPayment } from "../lib/verify-payment.js";
import type { Hash, Address } from "viem";

const router = Router();

router.post("/", async (req: Request, res: Response) => {
  try {
    const { protocolData, txHash, senderAddress } = req.body;

    if (!protocolData || typeof protocolData !== "object") {
      res.status(400).json({ error: "Missing protocolData" });
      return;
    }

    if (!txHash || !senderAddress) {
      res.status(400).json({ error: "Missing payment proof (txHash, senderAddress)" });
      return;
    }

    const payment = await verifyPayment(txHash as Hash, senderAddress as Address);
    if (!payment.valid) {
      res.status(402).json({ error: `Payment invalid: ${payment.error}` });
      return;
    }

    const result = await queryThreatModel(protocolData);
    res.json({ result });
  } catch (err: any) {
    console.error("Threat route error:", err);
    res.status(500).json({ error: "Threat analysis failed" });
  }
});

export default router;
