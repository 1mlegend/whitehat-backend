import { Router, type Request, type Response } from "express";
import { queryKnowledge } from "../lib/claude.js";
import { verifyPayment } from "../lib/verify-payment.js";
import type { Hash, Address } from "viem";

const router = Router();

router.post("/", async (req: Request, res: Response) => {
  try {
    const { topic, category, txHash, senderAddress } = req.body;

    if (!topic || typeof topic !== "string") {
      res.status(400).json({ error: "Missing topic" });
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

    const result = await queryKnowledge(topic, category || "General");
    res.json({ result });
  } catch (err: any) {
    console.error("Knowledge route error:", err);
    res.status(500).json({ error: "Knowledge query failed" });
  }
});

export default router;
