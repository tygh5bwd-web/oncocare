import { useState, useEffect } from "react";
import {
  loadReminders,
  saveReminders,
  createReminder,
  getTodayReminders,
  getTodayDateString,
  formatDisplayDateZh,
  formatReminderTime,
  deleteReminderById,
} from "./home-reminders.js";
import { useArticleScrollDrag } from "./home-article-scroll.js";
import {
  resolveEnergyFromRecord,
  getEnergyStatusDisplay,
  getSleepMetricDisplay,
} from "./energy-score.js";

/* 暖伴 OncoCare — 手機首頁 UI 預覽（mock，未串接後端） */

/** Hero 小暖圖：assets/hero-nuan.png（檔名為 nuan，非 naun） */
const HERO_IMAGE_VER = "20260603";
const HERO_IMAGE_SRC = `./assets/hero-nuan.png?v=${HERO_IMAGE_VER}`;

/** 首頁 Logo：assets/logo.png */
const APP_LOGO_SRC = "./assets/logo.png";
const HOSPITAL_EDU_IMAGE_SRC = "./assets/hospital.png";

const COLORS = {
  bg: "#FFFDF8",
  primary: "#FF9F0A",
  text: "#3A2414",
  textMuted: "#8A6E5A",
  bannerBg: "#FFF4D8",
  cardShadow: "0 8px 24px rgba(255,159,10,0.12)",
};

/** 正式頁面路徑 */
const PAGES = {
  home: "home.html",
  symptom: "symptom.html",
  aiChat: "ai-chat.html",
  resources: "resources.html",
  trend: "trend.html",
  todaySummary: "today-summary.html",
  more: "login.html",
};

const COMING_SOON_PAGE = "coming-soon.html";

/** 化療陪伴集點卡 — LINE LIFF */
const LINE_STAMP_CARD_URL =
  "https://liff.line.me/1654883656-XqwKRkd4/?searchId=547noszf&shopcardProgramId=01KCKGFD8CDDN8Y0FGNZBK5553&onetimePointId=3surtrdutfi148e7djueva3nc";

/** 桃園醫院衛教網 */
const TYGH_EDU_URL =
  "https://web2.tygh.mohw.gov.tw/classic/opfile/index.asp";

function goLineStampCard() {
  window.location.href = LINE_STAMP_CARD_URL;
}

function goPage(url) {
  window.location.href = url;
}

function goReady(pageKey) {
  const url = PAGES[pageKey];
  if (url) window.location.href = url;
}

function goComingSoon(featureName) {
  const url = new URL(COMING_SOON_PAGE, window.location.href);
  if (featureName) {
    url.searchParams.set("feature", featureName);
  }
  window.location.href = url.toString();
}

const MOCK = {
  userName: "Zhi",
  notifications: 1,
  status: {
    temperature: "37.2",
    tempStatus: "正常",
    mood: "普通",
    stress: "6",
    stressBadge: "偏高",
  },
  reminder: {
    time: "08:30",
    title: "記得服用藥物",
    detail: "化療後止吐藥（飯後）",
    done: true,
  },
  stampCard: {
    title: "化療陪伴集點卡",
    desc: "每一次治療，都是很勇敢的你\u00A0💛",
    hintLines: [
      "完成療程後",
      "可至護理站掃描",
      "或開啟 LINE 集點卡查看活動",
    ],
  },
  articles: [
    {
      title: "認識化學治療",
      cover: "images/chemo-cover.png",
    },
    {
      title: "認識人工血管",
      cover: "images/port-cover.png",
    },
    {
      title: "化療期間的飲食建議",
      cover: "images/diet-cover.png",
    },
    {
      title: "如何緩解治療後疲憊",
      cover: "images/fatigue-cover.png",
    },
  ],
};

const NAV_ITEMS = [
  { icon: "🏠", label: "首頁", nav: "home", href: PAGES.home },
  { icon: "📋", label: "紀錄", nav: "symptom", href: PAGES.symptom },
  { icon: "💬", label: "小暖", nav: "ai", href: PAGES.aiChat },
  { icon: "📚", label: "資源", nav: "resources", href: PAGES.resources },
  { icon: "👤", label: "更多", nav: "more", href: PAGES.more },
];

function openTyghEduInNewTab() {
  window.open(TYGH_EDU_URL, "_blank", "noopener,noreferrer");
}

function openMusicPage() {
  goComingSoon("音樂陪伴");
}

function handleNavClick(nav, href) {
  if (nav === "home") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  if (href) {
    goPage(href);
  }
}

function GiftIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect x="3" y="10" width="18" height="11" rx="2" fill="#FF7A00" />
      <rect x="3" y="7" width="18" height="4" rx="1" fill="#FFB74D" />
      <rect x="10.5" y="7" width="3" height="14" fill="#FF9F0A" />
      <path
        d="M12 7 C12 4 8 4 8 7 C8 4 4 4 4 7 C4 10 12 7 12 7 C12 7 20 10 20 7 C20 4 16 4 16 7 C16 4 12 4 12 7"
        fill="#E91E63"
        opacity="0.85"
      />
    </svg>
  );
}

function LineBuddyFallback() {
  return (
    <svg viewBox="0 0 100 110" width="100%" height="100%" aria-hidden>
      <ellipse cx="50" cy="98" rx="32" ry="6" fill="rgba(255,159,10,0.15)" />
      <circle cx="50" cy="52" r="32" fill="#FFD54F" />
      <circle cx="50" cy="55" r="28" fill="#FFCA28" />
      <ellipse cx="40" cy="48" rx="4" ry="5" fill="#5D4037" />
      <ellipse cx="60" cy="48" rx="4" ry="5" fill="#5D4037" />
      <path
        d="M42 58 Q50 66 58 58"
        stroke="#5D4037"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M62 62 C72 50 78 58 70 68 C65 74 58 70 62 62"
        fill="#F48FB1"
      />
      <circle cx="78" cy="38" r="6" fill="#F8BBD9" opacity="0.9" />
      <circle cx="22" cy="42" r="4" fill="#F8BBD9" />
      <text x="72" y="28" fontSize="8" fill="#FF9F0A">
        ♡
      </text>
    </svg>
  );
}

function LineBuddyIllustration() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div style={{ width: "100%", height: "100%" }}>
      {!imgFailed ? (
        <img
          src="/images/line-buddy.png"
          alt=""
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            objectPosition: "right bottom",
          }}
          onError={() => setImgFailed(true)}
        />
      ) : (
        <LineBuddyFallback />
      )}
    </div>
  );
}

function LineIconBadge() {
  return (
    <span
      style={{
        width: 26,
        height: 26,
        borderRadius: 13,
        background: "#FFFFFF",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 7,
        fontWeight: 800,
        color: "#06C755",
        letterSpacing: "-0.3px",
        flexShrink: 0,
      }}
    >
      LINE
    </span>
  );
}

/** 無去背 PNG 時的暫用插圖（透明底 SVG，非白底照片） */
function HeroIllustrationFallback() {
  return (
    <svg
      className="hero-illustration-fallback"
      viewBox="0 0 200 180"
      aria-hidden
    >
      <circle cx="130" cy="52" r="34" fill="#FFD54F" />
      <circle cx="130" cy="52" r="26" fill="#FFCA28" />
      <path
        d="M112 48 Q130 36 148 48"
        stroke="#FFB300"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="120" cy="50" rx="4" ry="5" fill="#5D4037" />
      <ellipse cx="140" cy="50" rx="4" ry="5" fill="#5D4037" />
      <path
        d="M122 60 Q130 66 138 60"
        stroke="#5D4037"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="78" cy="98" r="36" fill="#FFFFFF" stroke="#FFE0B2" strokeWidth="3" />
      <ellipse cx="66" cy="92" rx="5" ry="6" fill="#5D4037" />
      <ellipse cx="90" cy="92" rx="5" ry="6" fill="#5D4037" />
      <path
        d="M68 108 Q78 118 88 108"
        stroke="#5D4037"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="52" cy="78" r="8" fill="#FFECB3" />
      <circle cx="168" cy="118" r="6" fill="#FFE082" />
      <text x="28" y="36" fontSize="14" fill="#FF9F0A">
        ♡
      </text>
      <text x="172" y="40" fontSize="12" fill="#FF9F0A">
        ✿
      </text>
    </svg>
  );
}

const cardBase = {
  background: "#FFFFFF",
  boxShadow: COLORS.cardShadow,
};

const dualCardBase = {
  borderRadius: 18,
  padding: "10px 10px 8px",
  maxHeight: 210,
  boxSizing: "border-box",
  display: "flex",
  flexDirection: "column",
  justifyContent: "flex-start",
  height: "auto",
  width: "100%",
};

const styles = {
  shell: {
    minHeight: "100vh",
    background: COLORS.bg,
    fontFamily:
      "'SF Pro Text', 'SF Pro Display', 'PingFang TC', 'PingFang SC', 'Noto Sans TC', sans-serif",
    color: COLORS.text,
    position: "relative",
    overflowX: "hidden",
    overflowY: "visible",
  },
  articlesSection: {
    width: "100%",
    minWidth: 0,
  },
  header: {
    position: "relative",
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto auto",
    alignItems: "center",
    columnGap: 6,
    minHeight: 48,
    padding: "14px 16px 0",
    overflow: "visible",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    minWidth: 0,
    justifySelf: "start",
  },
  logoIcon: {
    width: 44,
    height: 44,
    flexShrink: 0,
    borderRadius: 0,
    overflow: "hidden",
    background: "transparent",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "none",
  },
  logoIconImg: {
    width: "118%",
    height: "118%",
    margin: "-9%",
    objectFit: "contain",
    display: "block",
    filter: "none",
  },
  logoText: {
    fontSize: 17,
    fontWeight: 800,
    color: COLORS.primary,
    letterSpacing: "-0.2px",
  },
  logoSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  bellBtn: {
    position: "relative",
    width: 40,
    height: 40,
    borderRadius: 12,
    border: "none",
    background: "#FFFFFF",
    boxShadow: COLORS.cardShadow,
    fontSize: 18,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    justifySelf: "end",
    flexShrink: 0,
  },
  bellDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    background: "#FF3B30",
    border: "2px solid #fff",
  },
  headerDate: {
    textAlign: "center",
    fontSize: 13,
    fontWeight: 600,
    color: "#8a6e5a",
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
    pointerEvents: "none",
  },
  content: {
    padding: 0,
  },
  sectionTitleLower: {
    fontSize: 16,
    fontWeight: 700,
    color: COLORS.text,
    margin: "14px 0 8px",
  },
  sectionHeaderRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    width: "100%",
    flexShrink: 0,
    margin: "14px 0 10px",
    minWidth: 0,
  },
  sectionHeaderTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: COLORS.text,
    margin: 0,
    lineHeight: 1.35,
    whiteSpace: "nowrap",
    flex: "0 1 auto",
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  sectionMoreLink: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: 600,
    border: "none",
    background: "none",
    cursor: "pointer",
    padding: "2px 0",
    flexShrink: 0,
    whiteSpace: "nowrap",
    lineHeight: 1.35,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: COLORS.text,
    margin: "20px 0 10px",
  },
  statusCard: {
    ...cardBase,
    borderRadius: 18,
    overflow: "hidden",
    width: "100%",
    border: "none",
    cursor: "pointer",
    textAlign: "inherit",
    padding: 0,
  },
  statusHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 10px 3px",
  },
  statusHeaderTitle: {
    fontSize: 13,
    fontWeight: 700,
    color: COLORS.text,
  },
  statusViewAll: {
    fontSize: 10,
    color: COLORS.primary,
    fontWeight: 600,
  },
  statusRow: {
    display: "flex",
    padding: "0 8px 7px",
    gap: 2,
  },
  statusCol: {
    flex: 1,
    textAlign: "center",
    padding: "3px 2px",
  },
  statusIcon: {
    fontSize: 15,
    marginBottom: 2,
    lineHeight: 1,
  },
  statusLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  statusValue: {
    fontSize: 16,
    fontWeight: 800,
    color: COLORS.text,
    lineHeight: 1.05,
  },
  statusValueMood: {
    fontSize: 14,
    fontWeight: 800,
    color: COLORS.text,
    lineHeight: 1.05,
  },
  statusValueUnit: {
    fontSize: 11,
    fontWeight: 700,
  },
  statusBadge: (type) => ({
    display: "inline-block",
    marginTop: 3,
    fontSize: 8,
    fontWeight: 700,
    padding: "2px 6px",
    borderRadius: 7,
    background: type === "ok" ? "#E8F5E9" : "#FFF3E0",
    color: type === "ok" ? "#2E7D32" : COLORS.primary,
  }),
  statusAlert: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    padding: "6px 8px",
    background: "#FFF8E1",
    borderTop: "1px solid #FFE082",
    fontSize: 9,
    color: "#8D6E00",
    lineHeight: 1.3,
    textAlign: "left",
  },
  dualRow: {
    minWidth: 0,
    alignItems: "stretch",
  },
  halfCard: {
    ...cardBase,
    ...dualCardBase,
    border: "none",
    textAlign: "left",
    height: "100%",
    maxHeight: 210,
  },
  halfCardTitle: {
    fontSize: 12,
    fontWeight: 700,
    color: COLORS.text,
    marginBottom: 0,
    display: "flex",
    alignItems: "center",
    gap: 4,
    flexShrink: 0,
  },
  reminderInner: {
    background: "#FFF8E1",
    borderRadius: 12,
    padding: "8px 8px 8px 10px",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 4,
    flex: 1,
    minHeight: 52,
  },
  reminderTime: {
    fontSize: 10,
    fontWeight: 700,
    color: COLORS.primary,
    marginBottom: 2,
  },
  reminderTitle: {
    fontSize: 11,
    fontWeight: 700,
    color: COLORS.text,
    marginBottom: 1,
    lineHeight: 1.3,
  },
  reminderDetail: {
    fontSize: 9,
    color: COLORS.textMuted,
    lineHeight: 1.35,
  },
  reminderCheck: {
    width: 18,
    height: 18,
    borderRadius: 9,
    background: COLORS.primary,
    color: "#fff",
    fontSize: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  addReminder: {
    marginTop: 0,
    fontSize: 11,
    fontWeight: 700,
    color: COLORS.primary,
    border: "none",
    background: "none",
    cursor: "pointer",
    padding: 0,
    textAlign: "left",
    flexShrink: 0,
  },
  reminderList: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    flex: 1,
    minHeight: 0,
    overflowY: "auto",
    marginBottom: 4,
  },
  reminderEmpty: {
    background: "#FFF8E1",
    borderRadius: 12,
    padding: "12px 10px",
    fontSize: 10,
    color: COLORS.textMuted,
    lineHeight: 1.45,
    textAlign: "center",
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  reminderInnerDone: {
    opacity: 0.72,
  },
  reminderRow: {
    display: "flex",
    alignItems: "stretch",
    gap: "4px",
    minWidth: 0,
  },
  reminderDeleteBtn: {
    flexShrink: 0,
    width: 28,
    minHeight: 28,
    alignSelf: "center",
    border: "none",
    borderRadius: 8,
    background: "rgba(255, 255, 255, 0.9)",
    color: "#A8907A",
    fontSize: 16,
    lineHeight: 1,
    cursor: "pointer",
    padding: 0,
    boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
  },
  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(58, 36, 20, 0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "16px",
    zIndex: 200,
  },
  modalPanel: {
    width: "100%",
    maxWidth: 360,
    background: "#fff",
    borderRadius: 20,
    padding: "20px 18px",
    boxShadow: "0 16px 40px rgba(0,0,0,0.18)",
    maxHeight: "90vh",
    overflowY: "auto",
  },
  modalTitle: {
    margin: "0 0 16px",
    fontSize: 18,
    fontWeight: 800,
    color: COLORS.text,
    textAlign: "center",
  },
  modalLabel: {
    display: "block",
    fontSize: 12,
    fontWeight: 700,
    color: COLORS.textMuted,
    marginBottom: 6,
  },
  modalInput: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    marginBottom: 12,
    borderRadius: 12,
    border: "1px solid #E8DDD0",
    fontSize: 16,
    fontFamily: "inherit",
    color: COLORS.text,
  },
  modalTextarea: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    marginBottom: 16,
    borderRadius: 12,
    border: "1px solid #E8DDD0",
    fontSize: 14,
    fontFamily: "inherit",
    minHeight: 72,
    resize: "vertical",
    color: COLORS.text,
  },
  modalRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 10,
    marginBottom: 4,
  },
  modalField: {
    marginBottom: 0,
  },
  modalActions: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 10,
  },
  modalBtnCancel: {
    padding: "12px 14px",
    borderRadius: 999,
    border: "2px solid #E8DDD0",
    background: "#fff",
    color: COLORS.textMuted,
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
  },
  modalBtnSave: {
    padding: "12px 14px",
    borderRadius: 999,
    border: "none",
    background: `linear-gradient(90deg, #FFD54F, ${COLORS.primary})`,
    color: "#fff",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
  },
  stampCard: {
    ...cardBase,
    ...dualCardBase,
    boxShadow: "0 8px 24px rgba(255,159,10,0.10)",
    minWidth: 0,
    maxWidth: "100%",
    overflow: "hidden",
    textAlign: "left",
    height: "100%",
    maxHeight: 210,
    padding: "8px 7px 6px",
  },
  stampHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 0,
    gap: 4,
    minWidth: 0,
    flexShrink: 0,
  },
  stampTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: 5,
    flex: 1,
    minWidth: 0,
    overflow: "hidden",
  },
  stampTitle: {
    margin: 0,
    fontSize: 12,
    fontWeight: 700,
    color: "#FF7A00",
    lineHeight: 1.3,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    minWidth: 0,
    flex: 1,
  },
  stampHeaderRight: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    flexShrink: 0,
  },
  stampGiftIcon: {
    width: 18,
    height: 18,
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
  },
  stampHelpBtn: {
    width: 20,
    height: 20,
    borderRadius: 10,
    border: "none",
    background: "#F5EFE6",
    color: "#8A6E5A",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    lineHeight: 1,
  },
  stampChevron: {
    fontSize: 14,
    color: "#C4B5A5",
    fontWeight: 600,
  },
  stampBody: {
    display: "block",
    flex: "0 0 auto",
    marginBottom: 0,
    minWidth: 0,
  },
  stampTextCol: {
    minWidth: 0,
    textAlign: "left",
    overflow: "visible",
  },
  stampDesc: {
    margin: 0,
    fontSize: 11,
    fontWeight: 500,
    color: COLORS.text,
    lineHeight: 1.45,
    maxWidth: "100%",
    boxSizing: "border-box",
    whiteSpace: "normal",
    wordBreak: "keep-all",
    overflowWrap: "anywhere",
  },
  stampHintRow: {
    display: "flex",
    alignItems: "flex-end",
    gap: 2,
    minWidth: 0,
  },
  stampHint: {
    margin: 0,
    flex: 1,
    minWidth: 0,
    fontSize: 10,
    fontWeight: 400,
    color: COLORS.textMuted,
    lineHeight: 1.4,
    whiteSpace: "pre-line",
  },
  stampIllusWrap: {
    width: 22,
    height: 26,
    flexShrink: 0,
    pointerEvents: "none",
  },
  lineBtn: {
    width: "100%",
    maxWidth: "100%",
    height: 42,
    borderRadius: 999,
    border: "none",
    background: "linear-gradient(90deg, #FFD54F 0%, #FFB300 45%, #FF9F0A 100%)",
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: 700,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    boxShadow: "0 4px 12px rgba(255, 122, 0, 0.25)",
    marginTop: 12,
    flexShrink: 0,
    whiteSpace: "nowrap",
    padding: "0 8px",
    boxSizing: "border-box",
  },
  articleScroll: {},
  bottomNav: {
    position: "fixed",
    bottom: 0,
    left: "50%",
    transform: "translateX(-50%)",
    width: "100%",
    maxWidth: 430,
    background: "rgba(255, 255, 255, 0.88)",
    WebkitBackdropFilter: "blur(12px)",
    backdropFilter: "blur(12px)",
    borderTop: "1px solid rgba(255, 159, 10, 0.12)",
    display: "flex",
    justifyContent: "space-around",
    padding: "8px 6px 24px",
    boxShadow: "0 -4px 20px rgba(0, 0, 0, 0.04)",
    zIndex: 100,
  },
  navItem: (active) => ({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 3,
    border: "none",
    background: "none",
    cursor: "pointer",
    padding: "4px 6px",
    color: active ? COLORS.primary : "#B0A090",
    fontSize: 10,
    fontWeight: active ? 700 : 500,
  }),
  navIcon: (active) => ({
    fontSize: 22,
    lineHeight: 1,
    opacity: active ? 1 : 0.45,
    filter: active ? "none" : "grayscale(1)",
  }),
};

const EMPTY_STATUS = {
  temperature: "—",
  tempStatus: "尚無紀錄",
  mood: "—",
  sleep: "—",
  sleepState: "—",
  stress: "—",
  stressBadge: "—",
  feverAlert: null,
  distressAlert: null,
  energyPercent: null,
  energyStatus: null,
};

const EMPTY_REMINDER_FORM = {
  date: "",
  time: "09:00",
  title: "",
  note: "",
};

const CARE_TIPS = [
  {
    icon: "💧",
    title: "補充水分",
    desc: "多喝水，幫助身體代謝",
  },
  {
    icon: "🌙",
    title: "規律休息",
    desc: "維持作息，充足睡眠",
  },
  {
    icon: "❤️",
    title: "避免過度疲勞",
    desc: "量力而為，適時休息",
  },
];

function formatTempDisplay(temperature) {
  if (!temperature || temperature === "—") return "—";
  return `${temperature}°C`;
}

function getMoodStateLabel(mood) {
  if (!mood || mood === "—") return "—";
  if (["還不錯", "普通", "尚可", "平穩", "良好", "開心"].includes(mood)) return "平穩";
  return "觀察中";
}

function getFeverRiskContent(displayStatus) {
  if (displayStatus.feverAlert) {
    return {
      main: "今日有發燒紀錄",
      sub:
        "請留意身體狀況並持續觀察體溫，必要時儘速尋求醫療協助。",
      hasFever: true,
    };
  }
  return {
    main: "今日無發燒紀錄",
    sub: "目前狀態穩定，請持續觀察體溫。",
    hasFever: false,
  };
}

export default function HomePreview({ status = null, statusLoading = false }) {
  const [activeNav, setActiveNav] = useState(0);
  const [reminders, setReminders] = useState([]);
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [reminderForm, setReminderForm] = useState(EMPTY_REMINDER_FORM);

  useEffect(() => {
    setReminders(loadReminders());
  }, []);

  const {
    scrollRef: articleScrollRef,
    onPointerDown: onArticleScrollPointerDown,
    shouldSuppressClick: shouldSuppressArticleClick,
  } = useArticleScrollDrag();

  const todayReminders = getTodayReminders(reminders);
  const headerDateLabel = formatDisplayDateZh();
  const headerDateIso = getTodayDateString();

  function openReminderModal() {
    setReminderForm({
      date: getTodayDateString(),
      time: "09:00",
      title: "",
      note: "",
    });
    setReminderModalOpen(true);
  }

  function closeReminderModal() {
    setReminderModalOpen(false);
  }

  function handleReminderField(field, value) {
    setReminderForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSaveReminder(e) {
    e.preventDefault();
    const title = reminderForm.title.trim();
    if (!title) {
      alert("請輸入提醒事項");
      return;
    }
    if (!reminderForm.date || !reminderForm.time) {
      alert("請選擇日期與時間");
      return;
    }
    const next = [
      ...reminders,
      createReminder({
        date: reminderForm.date,
        time: reminderForm.time,
        title,
        note: reminderForm.note,
      }),
    ];
    setReminders(next);
    saveReminders(next);
    closeReminderModal();
  }

  function toggleReminderDone(id) {
    const next = reminders.map((item) =>
      item.id === id ? { ...item, done: !item.done } : item
    );
    setReminders(next);
    saveReminders(next);
  }

  function handleDeleteReminder(id, title) {
    const label = title ? `「${title}」` : "這則提醒";
    if (!window.confirm(`確定要刪除${label}嗎？`)) return;
    const next = deleteReminderById(reminders, id);
    setReminders(next);
    saveReminders(next);
  }

  function handleHeroAiCompanionClick() {
    setActiveNav(2);
    handleNavClick("ai", PAGES.aiChat);
  }

  const displayStatus = statusLoading
    ? {
        ...MOCK.status,
        temperature: "…",
        tempStatus: "讀取中",
        mood: "…",
        stress: "…",
        stressBadge: "…",
        feverAlert: null,
        distressAlert: null,
      }
    : status || EMPTY_STATUS;

  const tempStatus =
    displayStatus.tempStatus ||
    (displayStatus.temperature && displayStatus.temperature !== "—"
      ? parseFloat(displayStatus.temperature) >= 38
        ? "偏高"
        : "正常"
      : "尚無紀錄");

  const stressBadge =
    displayStatus.stressBadge ||
    (displayStatus.stress && displayStatus.stress !== "—"
      ? parseFloat(displayStatus.stress) >= 7
        ? "偏高"
        : "普通"
      : "—");

  const energyResolved =
    !statusLoading && status ? resolveEnergyFromRecord(status) : null;
  const energyPercent = energyResolved?.energyPercent ?? null;
  const energyStatus = energyResolved?.energyStatus ?? "balance";
  const stableState = getEnergyStatusDisplay(energyStatus, statusLoading);
  const feverRisk = getFeverRiskContent(displayStatus);
  const moodStateLabel = statusLoading ? "…" : getMoodStateLabel(displayStatus.mood);
  const sleepMetric = statusLoading
    ? { value: "…", state: "…" }
    : getSleepMetricDisplay(displayStatus.sleep);
  const sleepHours = sleepMetric.value;
  const sleepState = sleepMetric.state;

  return (
    <div className="oc-app-shell" style={styles.shell}>
        <header className="oc-home-header" style={styles.header}>
          <div style={styles.logo}>
            <div style={styles.logoIcon} className="oc-home-logo">
              <img
                src={APP_LOGO_SRC}
                alt=""
                style={styles.logoIconImg}
                decoding="async"
                draggable={false}
              />
            </div>
            <div>
              <div style={styles.logoText}>暖伴 OncoCare</div>
              <div style={styles.logoSub}>陪伴你走過每一步 ♡</div>
            </div>
          </div>
          <time
            className="oc-home-header-date"
            style={styles.headerDate}
            dateTime={headerDateIso}
          >
            {headerDateLabel}
          </time>
          <button
            type="button"
            style={styles.bellBtn}
            aria-label="通知"
            onClick={() => goComingSoon("通知")}
          >
            🔔
            {MOCK.notifications > 0 && <span style={styles.bellDot} />}
          </button>
        </header>

        <main className="oc-home-main" style={styles.content}>
          <div className="hero-section">
            <section className="oc-hero-banner">
              <div className="oc-hero-left hero-content left-content">
                <h2 className="oc-hero-title hero-title">你並不孤單</h2>
                <p className="oc-hero-subtitle hero-subtitle">暖伴一直都在 ❣</p>
                <div className="oc-hero-desc hero-desc">
                  <span>提供心靈支持、症狀紀錄與照護</span>
                  <span>資源，讓您在治療路上更安心</span>
                </div>
                <button
                  type="button"
                  className="hero-ai-btn"
                  onClick={handleHeroAiCompanionClick}
                >
                  <span className="hero-ai-btn-icon" aria-hidden>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M5 5.5h14A2.5 2.5 0 0 1 21.5 8v6.5A2.5 2.5 0 0 1 19 17H9.8L5.5 20.2V17H5A2.5 2.5 0 0 1 2.5 14.5V8A2.5 2.5 0 0 1 5 5.5Z"
                        fill="currentColor"
                      />
                    </svg>
                  </span>
                  <span className="hero-ai-btn-text">與小暖聊天</span>
                </button>
              </div>
              <div className="hero-illustration hero-dog" aria-hidden="true">
                <img src={HERO_IMAGE_SRC} alt="" decoding="async" />
              </div>
            </section>
          </div>

          <div className="oc-home-body">
          {/* 醫院衛教專區 — 單一橫向卡片 */}
          <button
            type="button"
            className="oc-hospital-edu-card"
            onClick={openTyghEduInNewTab}
          >
            <span className="oc-hospital-edu-icon" aria-hidden>
              <img
                src={HOSPITAL_EDU_IMAGE_SRC}
                alt=""
                className="oc-hospital-edu-icon-img"
                decoding="async"
              />
            </span>
            <span className="oc-hospital-edu-copy">
              <span className="oc-hospital-edu-title">醫院衛教專區</span>
              <span className="oc-hospital-edu-sub">
                癌症照護｜化療副作用｜手術須知｜一般照護
              </span>
            </span>
            <span className="oc-hospital-edu-cta">立即查看 →</span>
          </button>

          {/* 今日狀態區塊 */}
          <section className="oc-today-status-block today-status-card">
            <div className="oc-today-status-head">
              <h2 className="oc-today-status-title">今日狀態</h2>
              <button
                type="button"
                className="oc-today-status-more"
                onClick={() => goReady("todaySummary")}
              >
                查看更多 ›
              </button>
            </div>

            <div className="oc-today-status-hero-row">
              <div className="oc-energy-card">
                <div className="oc-energy-top">
                  <span className="oc-energy-label">身體能量</span>
                  <span
                    className={`oc-energy-icon oc-energy-icon--${energyStatus}`}
                    aria-hidden
                  >
                    ⚡
                  </span>
                </div>
                <div
                  className={`oc-energy-value oc-energy-value--${energyStatus}`}
                >
                  {statusLoading
                    ? "…"
                    : energyPercent != null
                      ? `${energyPercent}%`
                      : "—"}
                </div>
                <div className="oc-energy-track" aria-hidden>
                  <div
                    className={`oc-energy-fill oc-energy-fill--${energyStatus}`}
                    style={{ width: `${energyPercent ?? 0}%` }}
                  />
                </div>
                <div className="oc-energy-scale" aria-hidden>
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>

              <div
                className={`oc-stable-card ${stableState.className}`}
              >
                <div className="oc-stable-head">
                  <span className="oc-stable-title">{stableState.title}</span>
                </div>
                <p className="oc-stable-desc">
                  {stableState.desc.map((line, index) => (
                    <span key={index}>
                      {line}
                      {index < stableState.desc.length - 1 ? <br /> : null}
                    </span>
                  ))}
                </p>
                <div className="oc-stable-deco" aria-hidden>
                  {stableState.decor.map((icon, index) => (
                    <span key={index} className="oc-stable-deco-icon">
                      {icon}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="oc-today-status-metrics">
              <div className="oc-metric-card">
                <span className="oc-metric-icon" aria-hidden>
                  🌡️
                </span>
                <span className="oc-metric-label">體溫</span>
                <span className="oc-metric-value">
                  {statusLoading
                    ? "…"
                    : formatTempDisplay(displayStatus.temperature)}
                </span>
                <span
                  className={`oc-metric-state ${
                    tempStatus === "偏高" ? "is-warn" : "is-ok"
                  }`}
                >
                  {statusLoading ? "…" : tempStatus}
                </span>
              </div>
              <div className="oc-metric-card">
                <span className="oc-metric-icon" aria-hidden>
                  😊
                </span>
                <span className="oc-metric-label">心情</span>
                <span className="oc-metric-value">
                  {statusLoading ? "…" : displayStatus.mood}
                </span>
                <span className="oc-metric-state is-calm">
                  {moodStateLabel}
                </span>
              </div>
              <div className="oc-metric-card">
                <span className="oc-metric-icon" aria-hidden>
                  🌙
                </span>
                <span className="oc-metric-label">睡眠</span>
                <span className="oc-metric-value">
                  {sleepHours}
                </span>
                <span className="oc-metric-state is-good">{sleepState}</span>
              </div>
            </div>

            <div className="oc-care-tips-card">
              <div className="oc-care-tips-head">
                <span className="oc-care-tips-icon" aria-hidden>
                  🌿
                </span>
                <span className="oc-care-tips-title">今日照護建議</span>
              </div>
              <div className="oc-care-tips-grid">
                {CARE_TIPS.map((tip) => (
                  <div key={tip.title} className="oc-care-tip-item">
                    <span className="oc-care-tip-icon" aria-hidden>
                      {tip.icon}
                    </span>
                    <span className="oc-care-tip-title">{tip.title}</span>
                    <span className="oc-care-tip-desc">{tip.desc}</span>
                  </div>
                ))}
              </div>
            </div>

            <div
              className={`oc-fever-risk-card${
                feverRisk.hasFever ? " is-alert" : ""
              }`}
            >
              <div className="oc-fever-risk-icon" aria-hidden>
                🛡️
              </div>
              <div className="oc-fever-risk-copy">
                <span className="oc-fever-risk-title">發燒風險提醒</span>
                <span className="oc-fever-risk-main">{feverRisk.main}</span>
                <span className="oc-fever-risk-sub">{feverRisk.sub}</span>
              </div>
              <button
                type="button"
                className="oc-fever-risk-btn"
                onClick={() => goReady("symptom")}
              >
                <span aria-hidden>🌡️</span>
                記錄體溫 &gt;
              </button>
            </div>
          </section>

          {/* 今日提醒 + LINE 集點卡 */}
          <div className="oc-home-dual-row" style={styles.dualRow}>
            <div className="oc-reminder-card" style={styles.halfCard}>
              <div className="oc-half-card-title" style={styles.halfCardTitle}>
                🔔 今日提醒
              </div>
              <div style={styles.reminderList}>
                {todayReminders.length === 0 ? (
                  <div style={styles.reminderEmpty}>
                    今天還沒有提醒
                    <br />
                    點下方新增一則
                  </div>
                ) : (
                  todayReminders.map((item) => (
                    <div key={item.id} style={styles.reminderRow}>
                      <div
                        style={{
                          ...styles.reminderInner,
                          ...(item.done ? styles.reminderInnerDone : {}),
                          cursor: "pointer",
                          flex: 1,
                          minWidth: 0,
                        }}
                        onClick={() => toggleReminderDone(item.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") toggleReminderDone(item.id);
                        }}
                        role="button"
                        tabIndex={0}
                        title="點一下標記完成"
                      >
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={styles.reminderTime}>
                            {formatReminderTime(item.time)}
                          </div>
                          <div style={styles.reminderTitle}>{item.title}</div>
                          {item.note ? (
                            <div style={styles.reminderDetail}>{item.note}</div>
                          ) : null}
                        </div>
                        {item.done ? (
                          <span style={styles.reminderCheck}>✓</span>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        style={styles.reminderDeleteBtn}
                        aria-label={`刪除提醒：${item.title}`}
                        title="刪除"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteReminder(item.id, item.title);
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))
                )}
              </div>
              <button
                type="button"
                style={styles.addReminder}
                onClick={openReminderModal}
              >
                ＋ 新增提醒
              </button>
            </div>

            <div className="oc-stamp-card" style={styles.stampCard}>
              <div className="oc-stamp-header" style={styles.stampHeader}>
                <div style={styles.stampTitleRow}>
                  <span style={styles.stampGiftIcon}>
                    <GiftIcon size={18} />
                  </span>
                  <h4 style={styles.stampTitle}>{MOCK.stampCard.title}</h4>
                </div>
                <div style={styles.stampHeaderRight}>
                  <button
                    type="button"
                    style={styles.stampHelpBtn}
                    aria-label="說明"
                    onClick={() => goComingSoon("集點卡說明")}
                  >
                    ?
                  </button>
                  <span style={styles.stampChevron}>›</span>
                </div>
              </div>

              <div className="oc-stamp-body" style={styles.stampBody}>
                <div style={styles.stampTextCol}>
                  <p className="title-text" style={styles.stampDesc}>
                    {MOCK.stampCard.desc}
                  </p>
                  <div style={styles.stampHintRow}>
                    <p style={styles.stampHint}>
                      {MOCK.stampCard.hintLines.join("\n")}
                    </p>
                    <div style={styles.stampIllusWrap}>
                      <LineBuddyIllustration />
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                style={styles.lineBtn}
                onClick={goLineStampCard}
              >
                <LineIconBadge />
                開啟 LINE 集點卡
              </button>
            </div>
          </div>

          {/* 音樂陪伴 — 資源入口卡 */}
          <button
            type="button"
            className="oc-music-companion-card"
            onClick={openMusicPage}
          >
            <span className="oc-music-companion-body">
              <span className="oc-music-companion-head">
                <span className="oc-music-companion-note" aria-hidden>
                  🎵
                </span>
                <span className="oc-music-companion-title">音樂陪伴</span>
              </span>
              <span className="oc-music-companion-sub">
                依照不同心情，找到適合此刻的聲音
              </span>
              <span className="oc-music-companion-tags">
                <span className="oc-music-tag oc-music-tag--relax">🌿 放鬆舒壓</span>
                <span className="oc-music-tag oc-music-tag--meditate">🧘 靜心冥想</span>
                <span className="oc-music-tag oc-music-tag--chant">📿 佛經誦念</span>
              </span>
            </span>
            <span className="oc-music-companion-cta">
              <span className="oc-music-companion-cta-text">開始探索</span>
              <span className="oc-music-companion-play" aria-hidden="true" />
            </span>
            <span className="oc-music-companion-deco" aria-hidden="true">
              <span className="oc-music-deco-note oc-music-deco-note--1">🎵</span>
              <span className="oc-music-deco-note oc-music-deco-note--2">🎵</span>
              <span className="oc-music-deco-star oc-music-deco-star--1">✨</span>
              <span className="oc-music-deco-star oc-music-deco-star--2">✨</span>
              <span className="oc-music-deco-leaf">🌿</span>
            </span>
          </button>

          {/* 最新照護文章 */}
          <section className="home-articles-block" style={styles.articlesSection}>
            <div className="article-header section-header">
              <h2>最新照護文章</h2>
              <a
                className="article-more"
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  goComingSoon("更多照護文章");
                }}
              >
                查看更多 ›
              </a>
            </div>
            <div
              ref={articleScrollRef}
              className="article-scroll"
              onPointerDownCapture={onArticleScrollPointerDown}
            >
              {MOCK.articles.map((a) => (
                <button
                  key={a.title}
                  type="button"
                  className="article-card"
                  onClick={() => {
                    if (shouldSuppressArticleClick()) return;
                    goComingSoon(`照護文章：${a.title}`);
                  }}
                >
                  <div
                    className="article-cover"
                    style={
                      a.cover
                        ? undefined
                        : { background: a.coverBg || "#FFF4D8" }
                    }
                  >
                    {a.cover ? (
                      <img src={a.cover} alt="" draggable={false} />
                    ) : (
                      <span className="article-cover-icon" aria-hidden>
                        {a.coverIcon || "📄"}
                      </span>
                    )}
                  </div>
                  <div className="article-content">
                    <h3 className="article-card-title">{a.title}</h3>
                  </div>
                </button>
              ))}
            </div>
          </section>
          </div>
        </main>

        {reminderModalOpen && (
          <div
            style={styles.modalOverlay}
            role="dialog"
            aria-modal="true"
            aria-labelledby="reminder-modal-title"
            onClick={closeReminderModal}
          >
            <form
              style={styles.modalPanel}
              onSubmit={handleSaveReminder}
              onClick={(e) => e.stopPropagation()}
            >
              <h2 id="reminder-modal-title" style={styles.modalTitle}>
                新增提醒
              </h2>
              <div style={styles.modalRow}>
                <div>
                  <label style={styles.modalLabel} htmlFor="reminder-date">
                    日期
                  </label>
                  <input
                    id="reminder-date"
                    type="date"
                    required
                    style={{ ...styles.modalInput, ...styles.modalField }}
                    value={reminderForm.date}
                    onChange={(e) =>
                      handleReminderField("date", e.target.value)
                    }
                  />
                </div>
                <div>
                  <label style={styles.modalLabel} htmlFor="reminder-time">
                    時間
                  </label>
                  <input
                    id="reminder-time"
                    type="time"
                    required
                    style={{ ...styles.modalInput, ...styles.modalField }}
                    value={reminderForm.time}
                    onChange={(e) =>
                      handleReminderField("time", e.target.value)
                    }
                  />
                </div>
              </div>
              <label style={styles.modalLabel} htmlFor="reminder-title">
                提醒事項
              </label>
              <input
                id="reminder-title"
                type="text"
                required
                maxLength={80}
                placeholder="例如：記得服用藥物"
                style={styles.modalInput}
                value={reminderForm.title}
                onChange={(e) =>
                  handleReminderField("title", e.target.value)
                }
              />
              <label style={styles.modalLabel} htmlFor="reminder-note">
                備註
              </label>
              <textarea
                id="reminder-note"
                placeholder="選填，例如：化療後止吐藥（飯後）"
                style={styles.modalTextarea}
                maxLength={200}
                value={reminderForm.note}
                onChange={(e) => handleReminderField("note", e.target.value)}
              />
              <div style={styles.modalActions}>
                <button
                  type="button"
                  style={styles.modalBtnCancel}
                  onClick={closeReminderModal}
                >
                  取消
                </button>
                <button type="submit" style={styles.modalBtnSave}>
                  儲存
                </button>
              </div>
            </form>
          </div>
        )}

      <nav
        className="oc-bottom-nav bottom-nav oc-bottom-tabbar oc-nav--app"
        aria-label="主要導覽"
      >
        {NAV_ITEMS.map((item, i) => (
          <button
            key={item.label}
            type="button"
            className={`nav-item${activeNav === i ? " active" : ""}${
              item.nav === "ai" ? " nav-ai" : ""
            }`}
            onClick={() => {
              setActiveNav(i);
              handleNavClick(item.nav, item.href);
            }}
          >
            {item.nav === "ai" ? (
              <span className="nav-icon-wrap">
                <span className="nav-icon">{item.icon}</span>
              </span>
            ) : (
              <span className="nav-icon">{item.icon}</span>
            )}
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
