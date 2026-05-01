"use client";

import { useState, useEffect } from "react";

const CONTRACT = "0x127288bCAfb43014315Edf08847ecB8C35f0517f";
const TOKEN    = "0x94c8d6AEdb42025ca0DE847D3f3b7f26Daa8a5f5";

export default function CyberpunkStake() {
  const [account, setAccount] = useState("");
  const [amount, setAmount]   = useState("");
  const [loading, setLoading] = useState(false);
  const [log, setLog]         = useState([]);

  const pushLog = (msg) => {
    setLog((l) => [...l.slice(-4), msg]);
  };

  const short = (a) => a && `${a.slice(0,6)}...${a.slice(-4)}`;

  // ── Connect ──
  const connect = async () => {
    if (!window.ethereum) return pushLog("metamask not found");
    const acc = await window.ethereum.request({ method: "eth_requestAccounts" });
    setAccount(acc[0]);
    pushLog("wallet connected");
  };

  // ── Stake ──
  const stake = async () => {
    try {
      setLoading(true);
      pushLog("approve init...");

      const { ethers } = await import("ethers");
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer   = await provider.getSigner();

      const token = new ethers.Contract(
        TOKEN,
        ["function approve(address,uint256)"],
        signer
      );

      const contract = new ethers.Contract(
        CONTRACT,
        ["function stake(uint256)"],
        signer
      );

      const value = ethers.parseUnits(amount, 18);

      await (await token.approve(CONTRACT, value)).wait();
      pushLog("approved ✔");

      await (await contract.stake(value)).wait();
      pushLog("staked ✔");

    } catch {
      pushLog("error ❌");
    } finally {
      setLoading(false);
    }
  };

  // ── Unstake ──
  const unstake = async () => {
    try {
      setLoading(true);
      pushLog("unstake init...");

      const { ethers } = await import("ethers");
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer   = await provider.getSigner();

      const contract = new ethers.Contract(
        CONTRACT,
        ["function unstake()"],
        signer
      );

      await (await contract.unstake()).wait();
      pushLog("unstaked ✔");

    } catch {
      pushLog("error ❌");
    } finally {
      setLoading(false);
    }
  };

  // ── UI ──
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700&display=swap');

        body {
          background: #05070d;
          margin: 0;
        }

        .grid {
          position: fixed;
          inset: 0;
          background-image: linear-gradient(#0ff2 1px, transparent 1px),
                            linear-gradient(90deg, #0ff2 1px, transparent 1px);
          background-size: 40px 40px;
          opacity: 0.08;
        }

        .scan {
          position: fixed;
          inset: 0;
          background: linear-gradient(transparent 95%, #00fff2 100%);
          animation: scan 6s linear infinite;
          opacity: 0.05;
        }

        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }

        .card {
          width: 360px;
          padding: 24px;
          border: 1px solid #00fff288;
          border-radius: 12px;
          background: #05070dcc;
          backdrop-filter: blur(12px);
          box-shadow: 0 0 40px #00fff233;
        }

        .title {
          font-family: 'Orbitron';
          color: #00fff2;
          font-size: 22px;
          text-shadow: 0 0 10px #00fff2;
        }

        .input {
          width: 100%;
          padding: 12px;
          margin-top: 14px;
          background: transparent;
          border: 1px solid #00fff244;
          color: #00fff2;
          font-family: 'Orbitron';
        }

        .btn {
          margin-top: 12px;
          width: 100%;
          padding: 12px;
          border: 1px solid #00fff2;
          background: transparent;
          color: #00fff2;
          font-family: 'Orbitron';
          cursor: pointer;
          transition: 0.2s;
        }

        .btn:hover {
          background: #00fff2;
          color: #05070d;
          box-shadow: 0 0 20px #00fff2;
        }

        .log {
          margin-top: 14px;
          font-size: 11px;
          color: #00fff2aa;
          font-family: monospace;
          height: 70px;
          overflow: hidden;
        }
      `}</style>

      <div className="grid" />
      <div className="scan" />

      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}>

        <div className="card">

          <div className="title">CYBER STAKE</div>

          <button className="btn" onClick={connect}>
            {account ? short(account) : "CONNECT"}
          </button>

          <input
            className="input"
            placeholder="ENTER AMOUNT"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <button className="btn" disabled={loading} onClick={stake}>
            {loading ? "PROCESS..." : "STAKE"}
          </button>

          <button className="btn" disabled={loading} onClick={unstake}>
            UNSTAKE
          </button>

          <div className="log">
            {log.map((l, i) => <div key={i}>› {l}</div>)}
          </div>

        </div>
      </div>
    </>
  );
}