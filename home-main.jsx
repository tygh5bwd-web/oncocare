import "./home-page.css";
import { useEffect, useState } from "react";

/** 正式首頁樣式版本（與 home.html、home-page.css 同步） */
const HOME_STYLE_VER = "20260606";

/**
 * 症狀頁跳回 home.html 時，若 head 缺 link 或 deploy 舊版，仍強制載入首頁 CSS。
 * home-page.css 為主（最後載入）；assets/home.css 為 build 備援。
 */
function ensureHomeStyles() {
  if (typeof document === "undefined") return;

  const specs = [
    {
      id: "oc-home-bundle-css",
      href: `assets/home.css?v=${HOME_STYLE_VER}`,
    },
    {
      id: "oc-home-page-css",
      href: `home-page.css?v=${HOME_STYLE_VER}`,
    },
  ];

  for (const { id, href } of specs) {
    if (document.getElementById(id)) continue;
    const resolved = new URL(href, window.location.href).href;
    const exists = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).some(
      (el) => el.href === resolved || el.getAttribute("href") === href
    );
    if (exists) continue;

    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
  }
}

ensureHomeStyles();
import { createRoot } from "react-dom/client";
import HomePreview from "./HomePreview.jsx";
import {
  resolveEnergyFromRecord,
  getSleepMetricDisplay,
} from "./energy-score.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyARJk10XNesvJoRP00ewTTH3riCJzJV59c",
  authDomain: "oncocare-fdc62.firebaseapp.com",
  projectId: "oncocare-fdc62",
  storageBucket: "oncocare-fdc62.firebasestorage.app",
  messagingSenderId: "679215823779",
  appId: "1:679215823779:web:92184d64a4b45f1ca73816",
  measurementId: "G-B0QW9C2C1Q",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

function mapSymptomToStatus(data) {
  const temp = data.temperature != null ? String(data.temperature) : "—";
  const stress =
    data.distress != null ? String(data.distress) : data.pain != null ? String(data.pain) : "—";
  const tempNum = parseFloat(temp);
  const stressNum = parseFloat(stress);
  const energy = resolveEnergyFromRecord(data);
  const sleepMetric = getSleepMetricDisplay(data.sleep);

  return {
    temperature: temp,
    tempStatus: Number.isFinite(tempNum) ? (tempNum >= 38 ? "偏高" : "正常") : "尚無紀錄",
    mood: data.mood || "—",
    sleep: data.sleep || "—",
    sleepState: sleepMetric.state,
    appetite: data.appetite || "—",
    stress,
    stressBadge: Number.isFinite(stressNum) ? (stressNum >= 7 ? "偏高" : "普通") : "—",
    painScore: data.painScore ?? data.pain ?? "—",
    activityAbility: data.activityAbility ?? data.energyLevel ?? null,
    energyPercent: energy?.energyPercent ?? null,
    energyStatus: energy?.energyStatus ?? null,
    feverAlert: data.feverAlert
      ? "今日有發燒情形，請留意感染風險並儘速尋求醫療協助"
      : null,
    distressAlert:
      Number.isFinite(stressNum) && stressNum >= 7
        ? "近期心理壓力較高，建議適時尋求支持與陪伴 🫶"
        : null,
  };
}

function HomeApp() {
  const [status, setStatus] = useState(null);
  const [statusLoading, setStatusLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        alert("請先登入");
        window.location.href = "login.html";
        return;
      }

      setStatusLoading(true);
      try {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);

        const q = query(
          collection(db, "symptoms"),
          where("userId", "==", user.uid),
          where("createdAt", ">=", todayStart),
          orderBy("createdAt", "desc"),
          limit(1)
        );
        const result = await getDocs(q);

        if (result.empty) {
          setStatus(null);
        } else {
          setStatus(mapSymptomToStatus(result.docs[0].data()));
        }
      } catch (err) {
        console.error(err);
        setStatus(null);
      } finally {
        setStatusLoading(false);
      }
    });

    return () => unsub();
  }, []);

  return <HomePreview status={status} statusLoading={statusLoading} />;
}

createRoot(document.getElementById("root")).render(<HomeApp />);
