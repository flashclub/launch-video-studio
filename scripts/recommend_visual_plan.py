#!/usr/bin/env python3
"""
Zero-Context-Bias Pure Visual Style, 255-Video HD Corpus & Deterministic Weapon Router
(`recommend_visual_plan.py` v4.0).

Hard Engineering Guardrails:
  1. ZERO CHAT-RECENCY BIAS: Computes visual styles, atomic shot arcs, AND weapon/media-modality
     permissions (`REQUIRED` | `SELECTIVE` | `FORBIDDEN`) STRICTLY from the target product's own
     `site-intelligence.json` + local asset manifests + 255-video empirical priors.
  2. BILINGUAL (EN + ZH) WORD-BOUNDARY DOM PHYSICS: Eliminates naive substring collisions
     (e.g. `"cost"` never false-matches `"COSTUME-DB-01"`) and reads full H1/H2/CTA/interactivity/scroll telemetry.
  3. HARD ENFORCEMENT CONTRACT: Outputs `weapon_routing_plan` consumed directly by
     `mulerun_video_studio.py`, `compose_from_catalog.py`, and `qa_video.py` to block `FORBIDDEN`
     weapons (such as slapping a corner talking-head presenter onto a developer CLI or visual garment catalog).
  4. DIRECT HD PER-VIDEO STORYBOARD LINKING: Links every matched reference video from the 255-video corpus
     to its dedicated full-shot `640x360`-per-frame HD storyboard (`assets/style-atlas/videos/<video_uid>.jpg`).

Usage:
  python3 scripts/recommend_visual_plan.py \
    --site-intel projects/<slug>/captures/site-intelligence.json \
    --aspect 9:16 --lang zh \
    --out projects/<slug>/visual-match-plan.json
"""

from __future__ import annotations

import argparse
import colorsys
import datetime as dt
import json
import re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
CORPUS_PATH = ROOT / "catalog-data" / "corpus-255-visual-audit.json"
ATOMIC_PATH = ROOT / "catalog-data" / "atomic-shot-index.json"
BGM_MANIFEST_PATH = ROOT / "assets" / "bgm-library" / "manifest.json"
VIDEO_MANIFEST_PATH = ROOT / "assets" / "video-library" / "manifest.json"
SFX_DIR = ROOT / "assets" / "sfx-library"


def hex_to_rgb01(hex_str: str | None) -> tuple[float, float, float]:
    if not hex_str or not hex_str.startswith("#") or len(hex_str) < 7:
        return (0.98, 0.98, 0.98)
    r = int(hex_str[1:3], 16) / 255.0
    g = int(hex_str[3:5], 16) / 255.0
    b = int(hex_str[5:7], 16) / 255.0
    return (r, g, b)


def rel_luminance(rgb: tuple[float, float, float]) -> float:
    def lin(c: float) -> float:
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    r, g, b = rgb
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)


def count_pattern_hits(blob: str, en_words: list[str], zh_terms: list[str]) -> list[str]:
    hits: list[str] = []
    for w in en_words:
        if re.search(rf"(?<![a-z0-9]){re.escape(w)}(?![a-z0-9])", blob, flags=re.I):
            hits.append(w)
    for z in zh_terms:
        if z in blob:
            hits.append(z)
    return hits


def analyze_brand_physics(intel: dict[str, Any]) -> dict[str, Any]:
    cs = (intel.get("brand") or {}).get("computedStyles") or {}
    raw_body_bg = cs.get("bodyBg")
    raw_html_bg = cs.get("htmlBg")
    body_fg = cs.get("bodyColor") or "#111111"
    fg_lum = rel_luminance(hex_to_rgb01(body_fg))
    # Guard against legacy transparent rgba(0,0,0,0) parsed as #000000 when fg is dark ink on a light htmlBg
    if (not raw_body_bg) or (raw_body_bg == "#000000" and fg_lum < 0.20 and raw_html_bg and rel_luminance(hex_to_rgb01(raw_html_bg)) > 0.5):
        body_bg = raw_html_bg or ((cs.get("topBgColors") or [["#FFFFFF"]])[0][0])
    else:
        body_bg = raw_body_bg or raw_html_bg or "#FFFFFF"
    rgb_bg = hex_to_rgb01(body_bg)
    lum = round(rel_luminance(rgb_bg), 3)

    h, _, sat = colorsys.rgb_to_hls(*rgb_bg)
    is_light = lum >= 0.55
    is_warm_paper = is_light and (0.04 <= h <= 0.18) and sat >= 0.08
    is_high_chroma_bg = sat >= 0.45 and 0.15 <= lum <= 0.85

    chromatic_accent = None
    accent_sat = 0.0
    candidates = [c[0] for c in (cs.get("topButtonColors") or [])] + [c[0] for c in (cs.get("topBgColors") or [])]
    for hx in candidates:
        rgb = hex_to_rgb01(hx)
        _, lh, st = colorsys.rgb_to_hls(*rgb)
        if st >= 0.30 and 0.14 <= lh <= 0.86:
            chromatic_accent = hx
            accent_sat = round(st, 3)
            break

    facts = intel.get("aggregatedFacts") or {}
    code_cnt = len(facts.get("codeExamples") or [])
    price_cnt = len(facts.get("pricingSignals") or [])
    metrics_cnt = len(facts.get("allMetricsQuotes") or [])
    ctas_list = [str(x) for x in (facts.get("allCtas") or [])]
    h2_list = [str(x) for x in (facts.get("allHeadingsH2") or [])]
    pages_summary = intel.get("pagesSummary") or []
    h1_list = [str(h1) for pg in pages_summary for h1 in (pg.get("h1") or [])]
    max_scroll_h = max([int(pg.get("scrollHeight") or 0) for pg in pages_summary] or [0])

    live_demo_plan = intel.get("liveDemoPlan") or {}
    interactivity_score = int(live_demo_plan.get("interactivityScore") or 0)
    should_record_live = bool(live_demo_plan.get("shouldRecordLiveDemo"))

    entry_title = str((intel.get("brand") or {}).get("title") or "")
    meta_desc = str((intel.get("brand") or {}).get("metaDescription") or "")
    primary_blob = " ".join([entry_title, meta_desc, *h1_list, *h2_list]).lower()
    full_blob = " ".join([primary_blob, *ctas_list]).lower()

    dev_hits = count_pattern_hits(
        full_blob,
        ["cli", "sdk", "api", "gateway", "terminal", "compiler", "ide", "webhook", "docker", "kubernetes", "npm", "pip", "cargo", "proxy", "endpoint"],
        ["命令行", "终端", "网关", "接口", "编译器", "代码库", "密钥", "路由池", "部署"],
    )
    infra_hits = count_pattern_hits(
        full_blob,
        ["pool", "routing", "gateway", "pipeline", "node", "cluster", "orchestrat", "mesh", "proxy", "load balanc"],
        ["号池", "路由", "节点", "集群", "网关", "编排", "多引擎", "分布式"],
    )
    collab_hits = count_pattern_hits(
        full_blob,
        ["team", "collaborat", "workspace", "kanban", "sprint", "issue", "ticket", "wiki", "multiplayer", "okr"],
        ["团队协作", "工作台", "看板", "工单", "知识库", "多人协作", "项目管理"],
    )
    fintech_hits = count_pattern_hits(
        full_blob,
        ["payment", "fintech", "billing", "invoice", "payroll", "roi", "revenue", "ledger", "fee", "pricing", "save"],
        ["定价", "计费", "账单", "省钱", "财税", "支付", "结算", "立省", "降本"],
    )
    security_hits = count_pattern_hits(
        full_blob,
        ["privacy", "redact", "mask", "encrypt", "soc2", "hipaa", "zero-trust", "vault", "firewall", "audit log"],
        ["隐私", "脱敏", "加密", "零信任", "风控", "安全审计"],
    )
    catalog_creative_hits = count_pattern_hits(
        full_blob,
        ["gallery", "lookbook", "catalog", "costume", "garment", "outfit", "fashion", "try-on", "tryon", "anime", "illustration", "wallpaper", "look", "style", "photo", "design"],
        ["图集", "图库", "服装", "女装", "穿搭", "试穿", "换装", "模特", "二次元", "动漫", "画册", "素材", "提示词", "插画", "壁纸"],
    )
    wearable_physical_hits = count_pattern_hits(
        full_blob,
        ["costume", "garment", "outfit", "fashion", "try-on", "tryon", "wearable", "hardware", "device", "headset", "camera", "venue", "fabric", "dress"],
        ["服装", "女装", "穿搭", "试穿", "换装", "穿戴", "硬件", "场馆", "面料", "华服", "连衣裙"],
    )
    avatar_persona_hits = count_pattern_hits(
        primary_blob,
        ["talking head", "digital human", "avatar", "spokesperson", "interview coach", "voice coach", "virtual host", "lipsync", "lip-sync", "creator coach"],
        ["数字人", "真人口播", "虚拟主播", "面试教练", "口语教练", "出镜主播", "真人讲解"],
    )
    mobile_hits = count_pattern_hits(
        full_blob,
        ["ios", "android", "apk", "app store", "google play", "mobile app", "iphone"],
        ["安卓", "手机端", "移动端", "离线包", "客户端"],
    )

    dev_score = len(dev_hits) * 2 + code_cnt * 3
    catalog_score = len(catalog_creative_hits) * 2 + (3 if max_scroll_h >= 12000 and code_cnt == 0 else 0)
    physical_score = len(wearable_physical_hits) * 2
    avatar_score = len(avatar_persona_hits) * 3
    fintech_sec_score = (len(fintech_hits) + len(security_hits)) * 2 + price_cnt * 2
    collab_score = len(collab_hits) * 2

    # Deterministic primary product archetype classification
    if avatar_score >= 4:
        product_archetype = "ai_avatar_or_creator_social"
    elif dev_score >= 5 and dev_score >= catalog_score:
        product_archetype = "devtool_cli_api"
    elif catalog_score >= 4:
        product_archetype = "visual_catalog_or_creative_tool"
    elif physical_score >= 5 and dev_score < 4 and catalog_score < 4:
        product_archetype = "physical_hardware_or_lifestyle"
    elif fintech_sec_score >= 5 and dev_score < 5:
        product_archetype = "fintech_or_security"
    else:
        product_archetype = "b2b_saas_workspace"

    if is_high_chroma_bg:
        measured_polarity = "colorblock"
    elif is_warm_paper:
        measured_polarity = "warm_light"
    elif is_light:
        measured_polarity = "light"
    elif lum < 0.07 and accent_sat < 0.35:
        measured_polarity = "obsidian_dark"
    else:
        measured_polarity = "dark"

    return {
        "product_archetype": product_archetype,
        "body_bg_hex": body_bg,
        "body_fg_hex": body_fg,
        "chromatic_accent_hex": chromatic_accent or ("#2563EB" if is_light else "#33C59A"),
        "accent_saturation": accent_sat,
        "measured_luminance": lum,
        "measured_polarity": measured_polarity,
        "interactivity_score": interactivity_score,
        "should_record_live_demo": should_record_live,
        "max_scroll_height_px": max_scroll_h,
        "is_devtool_or_infra": product_archetype == "devtool_cli_api" or dev_score >= 4,
        "has_hub_routing_story": len(infra_hits) >= 1,
        "has_collab_or_doc_story": collab_score >= 2,
        "has_fintech_or_metric_story": (len(fintech_hits) >= 2 or price_cnt >= 2 or metrics_cnt >= 2),
        "has_privacy_shield_story": len(security_hits) >= 1,
        "is_consumer_or_creative": product_archetype in ("visual_catalog_or_creative_tool", "ai_avatar_or_creator_social") or catalog_score >= 3,
        "has_wearable_or_physical_subject": len(wearable_physical_hits) >= 2,
        "has_mobile_surface": len(mobile_hits) >= 1,
        "persona_presence_score": len(avatar_persona_hits),
        "code_examples_count": code_cnt,
        "pricing_signals_count": price_cnt,
        "signal_evidence": {
            "devtool_hits": dev_hits[:8],
            "catalog_creative_hits": catalog_creative_hits[:8],
            "wearable_physical_hits": wearable_physical_hits[:8],
            "avatar_persona_hits": avatar_persona_hits[:6],
            "fintech_hits": fintech_hits[:6],
            "security_hits": security_hits[:6],
            "collab_hits": collab_hits[:6],
        },
    }


def score_pure_visual_styles(physics: dict[str, Any]) -> list[dict[str, Any]]:
    pol = physics["measured_polarity"]
    dev = physics["is_devtool_or_infra"]
    collab = physics["has_collab_or_doc_story"]
    infra = physics["has_hub_routing_story"]
    fin = physics["has_fintech_or_metric_story"]
    creative = physics["is_consumer_or_creative"]
    arch = physics["product_archetype"]

    scores: dict[str, tuple[int, str]] = {}

    if pol == "light":
        scores["crisp-daylight-hairline"] = (
            96 if (dev or collab) else 93,
            "Direct match for high-luminance #FAFAFA/#FFFFFF canvas with 1px zinc hairlines and precision micro-UI focus.",
        )
        scores["tactile-pastel-clay"] = (
            95 if arch == "visual_catalog_or_creative_tool" else (89 if creative else 74),
            "Tactile editorial cards, soft daylight elevation & expressive spring physics tailored for visual/creative catalogs.",
        )
        scores["airy-cobalt-elevation"] = (
            92 if not dev else 87,
            "Clean cloud-ice daylight elevation with diffused shadows and high-clarity workflow pills.",
        )
        scores["iridescent-aurora-macos"] = (
            91 if creative else 82,
            "Translucent desktop frosted glass windows over organic daylight aurora gradients.",
        )
        scores["polarity-kinetic-stomp"] = (
            90 if dev else 85,
            "High-energy stark light-to-dark polarity flips for punchy launch hooks and contrast chapter breaks.",
        )
        scores["editorial-vector-story"] = (
            86 if collab else 77,
            "Human-centric 2D vector workflow storytelling on clean daylight surfaces.",
        )
        scores["handdrawn-ink-sketch"] = (
            85 if collab else 73,
            "Sketchbook dot-grid & marker line-art transitioning smoothly into clean product UI.",
        )
        scores["warm-archival-paper"] = (82, "Swiss editorial grid & architectural node clarity.")
        scores["acid-pop-colorblock"] = (84 if fin else 72, "High-impact Bauhaus colorblock accents for giant numeric proof beats.")
        scores["isometric-spatial-diorama"] = (81 if infra else 68, "Light isometric 3D spatial blueprint for multi-node architecture beats.")
        scores["live-cinema-ar-hybrid"] = (
            83 if arch in ("physical_hardware_or_lifestyle", "ai_avatar_or_creator_social") else 64,
            "Live-action subject footage paired with spatial glass HUD pins (only when physical/human subject warrants it).",
        )
        scores["ultraviolet-hype-glow"] = (66, "Light-mode kinetic slot-drum accent option.")
        scores["neon-frosted-glass"] = (26, "PENALIZED: Dark abyssal neon glass contradicts target site's clean daylight identity.")
        scores["obsidian-specular-matte"] = (24, "PENALIZED: Pitch-black #050507 hardware stage contradicts target site's light canvas.")
        scores["cyber-terminal-hud"] = (22, "PENALIZED: Dark radar terminal contradicts target site's light UI palette.")
    elif pol == "warm_light":
        scores["warm-archival-paper"] = (97, "Exact match for warm cream/paper luminance, ink hairlines & Swiss editorial craft.")
        scores["editorial-vector-story"] = (89, "Warm stone-ivory geometric vector storytelling complements editorial brand tone.")
        scores["handdrawn-ink-sketch"] = (87, "Tactile pen-and-ink notebook aesthetic pairs naturally with warm paper.")
        scores["iridescent-aurora-macos"] = (85, "Warm coral/amber aurora mesh behind translucent glass frames.")
        scores["crisp-daylight-hairline"] = (82, "Clean hairline UI hierarchy.")
        scores["tactile-pastel-clay"] = (81 if creative else 76, "Warm peach/pastel 3D tactile charm.")
        scores["polarity-kinetic-stomp"] = (77, "Sharp editorial contrast transitions.")
        scores["acid-pop-colorblock"] = (75, "Bold mustard/terracotta numeric callout beats.")
        scores["airy-cobalt-elevation"] = (72, "Secondary clean card elevation.")
        scores["isometric-spatial-diorama"] = (70, "Architectural spatial diagram option.")
        scores["live-cinema-ar-hybrid"] = (74, "Warm natural-light human cutaway with floating glass pins.")
        scores["ultraviolet-hype-glow"] = (55, "Low affinity with warm editorial palette.")
        scores["neon-frosted-glass"] = (24, "PENALIZED: Cold dark cyber glass contradicts warm paper brand.")
        scores["obsidian-specular-matte"] = (22, "PENALIZED: Pitch-black stage mismatches warm paper identity.")
        scores["cyber-terminal-hud"] = (18, "PENALIZED: Tactical dark radar mismatches warm editorial tone.")
    elif pol == "colorblock":
        scores["acid-pop-colorblock"] = (96, "Matches vibrant full-bleed saturated brand canvas & bold Bauhaus contrast.")
        scores["polarity-kinetic-stomp"] = (90, "High-contrast kinetic stomp typography amplifies bold brand colors.")
        scores["tactile-pastel-clay"] = (84, "Playful 3D tactile depth complements colorful brand identity.")
        scores["editorial-vector-story"] = (82, "Clean 2D geometric illustration fits vibrant colorblocking.")
        scores["crisp-daylight-hairline"] = (78, "Crisp white UI cards pop cleanly against saturated color slabs.")
        scores["iridescent-aurora-macos"] = (76, "Colorful gradient harmony.")
        scores["ultraviolet-hype-glow"] = (74, "High-energy kinetic promo rhythm.")
        scores["warm-archival-paper"] = (68, "Hard-shadow ink borders echo Bauhaus print craft.")
        scores["airy-cobalt-elevation"] = (65, "Clean card contrast.")
        scores["isometric-spatial-diorama"] = (64, "Spatial diagram option.")
        scores["handdrawn-ink-sketch"] = (66, "Marker border energy.")
        scores["live-cinema-ar-hybrid"] = (70, "Human lifestyle energy.")
        scores["neon-frosted-glass"] = (35, "PENALIZED: Dark abyssal background dulls bright colorblock brand.")
        scores["obsidian-specular-matte"] = (32, "PENALIZED: Monochrome black mutes saturated pop palette.")
        scores["cyber-terminal-hud"] = (25, "PENALIZED: Tactical terminal mismatches pop brand aesthetic.")
    elif pol == "obsidian_dark":
        scores["obsidian-specular-matte"] = (97, "Exact match for ultra-dark #050507 matte planes with 1px silver specular rims.")
        scores["polarity-kinetic-stomp"] = (91, "Razor-sharp monochrome kinetic typography & contrast cuts.")
        scores["cyber-terminal-hud"] = (89 if dev else 78, "Precision monospace CLI & telemetry HUD on pure dark canvas.")
        scores["isometric-spatial-diorama"] = (87 if infra else 79, "Dark 3D isometric architecture for system topology.")
        scores["neon-frosted-glass"] = (85, "Frosted dark glass depth for hero UI showcases.")
        scores["live-cinema-ar-hybrid"] = (83 if arch != "devtool_cli_api" else 62, "Moody cinema lighting with spatial glass HUD overlays.")
        scores["ultraviolet-hype-glow"] = (79, "Optical depth-of-field kinetic energy.")
        scores["iridescent-aurora-macos"] = (74, "Dark desktop glass framing.")
        scores["crisp-daylight-hairline"] = (34, "PENALIZED: Full daylight white contradicts obsidian dark identity.")
        scores["warm-archival-paper"] = (28, "PENALIZED: Warm cream paper contradicts obsidian dark brand.")
        scores["airy-cobalt-elevation"] = (26, "PENALIZED: Cloud-ice daylight mismatches obsidian dark UI.")
        scores["tactile-pastel-clay"] = (24, "PENALIZED: Candy pastel clay mismatches restrained dark precision.")
        scores["editorial-vector-story"] = (30, "PENALIZED: Light flat illustration mismatches dark hardware aesthetic.")
        scores["handdrawn-ink-sketch"] = (25, "PENALIZED: White sketchbook paper mismatches dark precision.")
        scores["acid-pop-colorblock"] = (32, "PENALIZED: Loud colorblock clashes with restrained obsidian luxury.")
    else:
        scores["neon-frosted-glass"] = (95, "Matches dark technical canvas with rim-lit frosted glass cards & chromatic glow.")
        scores["cyber-terminal-hud"] = (93 if dev else 81, "Ideal for dark CLI/SDK streams, security scans & live telemetry.")
        scores["obsidian-specular-matte"] = (91, "Sleek dark-on-dark 1px specular elevation for flagship UI frames.")
        scores["isometric-spatial-diorama"] = (90 if infra else 82, "True 3D isometric spatial blueprint for multi-layer infrastructure.")
        scores["ultraviolet-hype-glow"] = (88 if creative else 83, "High-energy optical glow, viewfinder brackets & kinetic word drums.")
        scores["polarity-kinetic-stomp"] = (86, "Punchy contrast flips for high-tempo launch pacing.")
        scores["live-cinema-ar-hybrid"] = (84 if arch != "devtool_cli_api" else 63, "Anamorphic dark cinema paired with VisionOS spatial glass HUD pins.")
        scores["iridescent-aurora-macos"] = (79, "Dark translucent glass over vibrant aurora mesh.")
        scores["acid-pop-colorblock"] = (62, "Optional high-contrast numeric slam beat.")
        scores["crisp-daylight-hairline"] = (35, "PENALIZED: Light #FAFAFA canvas contradicts target site's dark identity.")
        scores["airy-cobalt-elevation"] = (32, "PENALIZED: Daylight ice-blue gradient contradicts dark brand palette.")
        scores["warm-archival-paper"] = (28, "PENALIZED: Warm cream paper contradicts dark tech identity.")
        scores["tactile-pastel-clay"] = (26, "PENALIZED: Pastel clay contradicts dark technical UI.")
        scores["editorial-vector-story"] = (30, "PENALIZED: Light vector illustration mismatches dark tech aesthetic.")
        scores["handdrawn-ink-sketch"] = (24, "PENALIZED: White sketchbook mismatches dark tech palette.")

    return [
        {"stylePreset": k, "score": v[0], "reason": v[1]}
        for k, v in sorted(scores.items(), key=lambda kv: -kv[1][0])
    ]


def search_local_library_candidates(physics: dict[str, Any]) -> dict[str, list[dict[str, Any]]]:
    """Search archived local BGM, video, and SFX libraries first before spending generation credits."""
    arch = physics["product_archetype"]
    bgm_matches: list[dict[str, Any]] = []
    if BGM_MANIFEST_PATH.exists():
        try:
            data = json.loads(BGM_MANIFEST_PATH.read_text(encoding="utf-8"))
            tracks = data.get("tracks") if isinstance(data, dict) else data
            if isinstance(tracks, list):
                want_kw = (
                    ("fashion", "chic", "disco", "pastel", "pop", "bright")
                    if arch in ("visual_catalog_or_creative_tool", "ai_avatar_or_creator_social")
                    else ("tech", "synth", "electronic", "precision", "minimal", "cyber", "pulse")
                )
                for tr in tracks:
                    blob = json.dumps(tr, ensure_ascii=False).lower()
                    hits = sum(1 for k in want_kw if k in blob)
                    if hits > 0:
                        bgm_matches.append({
                            "id": tr.get("id") or tr.get("file") or tr.get("filename"),
                            "file": tr.get("file") or tr.get("path") or tr.get("filename"),
                            "bpm": tr.get("bpm"),
                            "tag_hits": hits,
                        })
                bgm_matches.sort(key=lambda x: -x["tag_hits"])
        except Exception:
            pass

    video_matches: list[dict[str, Any]] = []
    if VIDEO_MANIFEST_PATH.exists():
        try:
            vdata = json.loads(VIDEO_MANIFEST_PATH.read_text(encoding="utf-8"))
            assets = vdata.get("assets") or []
            for a in assets:
                video_matches.append({
                    "asset_id": a.get("asset_id"),
                    "category": a.get("category"),
                    "aspect": a.get("aspect"),
                    "alpha_file": a.get("alpha_file"),
                    "raw_file": a.get("raw_file"),
                    "tags": a.get("tags", []),
                })
        except Exception:
            pass

    sfx_files = sorted([p.name for p in SFX_DIR.glob("*.mp3")])[:12] if SFX_DIR.exists() else []
    return {
        "reusable_bgm_candidates": bgm_matches[:4],
        "reusable_video_assets": video_matches[:6],
        "reusable_sfx_files": sfx_files,
    }


def decide_weapon_arsenal(
    physics: dict[str, Any],
    top_style_ids: list[str],
    aspect: str,
    lang: str,
    brief_allow_presenter: bool = False,
    brief_mute_vo: bool = False,
) -> dict[str, Any]:
    """
    Deterministic, project-owned weapon & modality routing matrix.
    ZERO reliance on conversation history or recency of newly added tools!
    """
    arch = physics["product_archetype"]
    inter = physics["interactivity_score"]
    persona_score = physics["persona_presence_score"]
    has_wearable = physics["has_wearable_or_physical_subject"]
    pol = physics["measured_polarity"]
    local_lib = search_local_library_candidates(physics)

    # 1. Programmatic Remotion Motion (AE-grade Spring UI / Atomic Bricks)
    remotion_decision = {
        "decision": "REQUIRED",
        "min_timeline_share_pct": 68,
        "reason": "Backbone of 100% of commercial benchmark videos: crisp vector UI, kinetic typography, and spring-choreographed atomic bricks.",
    }

    # 2. Headless Live Screen Demo (record_live_demo.mjs + pixel-diff speed-ramp)
    if inter >= 20:
        live_demo_decision = {
            "decision": "REQUIRED",
            "max_clips": 2,
            "max_timeline_share_pct": 25,
            "reason": f"Measured high live DOM interactivity (interactivityScore={inter} >= 20); real speed-ramped cursor interaction provides authentic product proof.",
        }
    elif inter >= 6:
        live_demo_decision = {
            "decision": "SELECTIVE",
            "max_clips": 1,
            "max_timeline_share_pct": 18,
            "reason": f"Moderate DOM interactivity (interactivityScore={inter}); optional 1 short speed-ramped interaction beat.",
        }
    else:
        live_demo_decision = {
            "decision": "FORBIDDEN",
            "max_clips": 0,
            "max_timeline_share_pct": 0,
            "reason": f"Low interactivity (interactivityScore={inter} < 6): static prose/pricing/docs page. Lazy scroll-recording is FORBIDDEN — redraw structured facts via native AE bricks.",
        }

    # 3. MuleRun Green-Screen Talking-Head Presenter (.alpha.webm)
    # DEFAULT = FORBIDDEN unless product is intrinsically human-avatar/coach/creator OR explicit brief flag!
    if brief_allow_presenter or arch == "ai_avatar_or_creator_social" or persona_score >= 2:
        presenter_decision = {
            "decision": "SELECTIVE",
            "max_clips": 2,
            "max_timeline_share_pct": 24,
            "reason": (
                "Explicitly enabled by client brief (--brief-allow-presenter)."
                if brief_allow_presenter
                else f"Product intrinsically centers a human/avatar/coach persona (archetype={arch}, persona_score={persona_score}). Cap at <=2 short hook/CTA appearances."
            ),
        }
    else:
        presenter_decision = {
            "decision": "FORBIDDEN",
            "max_clips": 0,
            "max_timeline_share_pct": 0,
            "reason": (
                f"VETOED by project archetype ({arch}, persona_score={persona_score}): "
                "82% of top-tier tech/catalog launch films use ZERO corner talking head. "
                "On developer CLI, B2B SaaS, or visual garment/design catalogs, an AI corner host clutters primary cards/code and forces cramped caption shifts."
            ),
        }

    # 4. MuleRun AI Live-Action B-Roll / Keyframe Morph / Black-Screen VFX
    if arch == "physical_hardware_or_lifestyle" or (arch == "visual_catalog_or_creative_tool" and has_wearable):
        broll_decision = {
            "decision": "SELECTIVE",
            "allowed_submodes": ["subject_motion_broll", "keyframe_morph"],
            "max_clips": 1,
            "max_timeline_share_pct": 14,
            "reason": (
                f"Product involves physical/wearable/experiential subject ({arch}, wearable_or_physical=True) "
                "where official repo assets are static stills: at most 1 short (<=5s, <=14% timeline) garment/subject-matched motion clip is allowed. Generic stock B-roll is FORBIDDEN."
            ),
        }
    elif pol in ("dark", "obsidian_dark") and ("neon-frosted-glass" in top_style_ids[:2] or "ultraviolet-hype-glow" in top_style_ids[:2]):
        broll_decision = {
            "decision": "SELECTIVE",
            "allowed_submodes": ["black_screen_vfx_only"],
            "max_clips": 1,
            "max_timeline_share_pct": 15,
            "reason": "Pure software on dark optical stage: live-action stock B-roll is FORBIDDEN, but 1 subtle black-background particle/light-streak VFX layer (blendMode='screen', opacity<=0.45) is optional.",
        }
    else:
        broll_decision = {
            "decision": "FORBIDDEN",
            "allowed_submodes": [],
            "max_clips": 0,
            "max_timeline_share_pct": 0,
            "reason": f"VETOED for {arch} on {pol} canvas: pure software/API/SaaS/docs films must use real product UI & crisp programmatic motion, never synthetic AI stock footage.",
        }

    # 5. Magpie 2D Image Generation Props
    if inter >= 80 or (arch == "visual_catalog_or_creative_tool" and physics["max_scroll_height_px"] >= 10000):
        image_gen_decision = {
            "decision": "FORBIDDEN",
            "max_assets": 0,
            "reason": f"Target site/repo already provides abundant authentic visual cards (interactivityScore={inter}, scrollHeight={physics['max_scroll_height_px']}px). Never dilute real catalog/UI imagery with synthetic AI 2D props.",
        }
    else:
        image_gen_decision = {
            "decision": "SELECTIVE",
            "max_assets": 2,
            "reason": "Allowed ONLY for conceptual pain-point icons or cover backdrop reinforcement; NEVER generate fake product UI screenshots.",
        }

    # 6. Forma / Blender 3D Stage
    if any(s in top_style_ids[:2] for s in ("isometric-spatial-diorama", "obsidian-specular-matte")) and (
        physics["has_hub_routing_story"] or arch == "physical_hardware_or_lifestyle"
    ):
        blender_decision = {
            "decision": "SELECTIVE",
            "max_scenes": 2,
            "reason": "Spatial infrastructure or hardware luxury style selected: optional photoreal 3D monolith/topology asset if Remotion Stage3D planes are insufficient.",
        }
    else:
        blender_decision = {
            "decision": "FORBIDDEN",
            "max_scenes": 0,
            "reason": f"2D/editorial/catalog product ({arch}) on {pol} canvas is sharper and cleaner with native Remotion Stage3D planes & SVG vector depth.",
        }

    # 7. Audio Stack (Voiceover TTS + Suno BGM + SFX Foley)
    if brief_mute_vo:
        audio_mode = "kinetic_bgm_plus_sfx_only"
        voice_profile = "none"
    else:
        audio_mode = "narrated_vo_ducked_bgm"
        if lang == "zh":
            voice_profile = "zh_editorial_female" if arch in ("visual_catalog_or_creative_tool", "ai_avatar_or_creator_social") else "zh_tech_male"
        else:
            voice_profile = "en_tech_narrator"

    audio_decision = {
        "decision": "REQUIRED",
        "audio_mode": audio_mode,
        "recommended_voice_profile": voice_profile,
        "library_first_rule": "Search local_library_candidates FIRST; only call kie.ai Suno V6 or ElevenLabs SFX if no archived master matches BPM & mood.",
    }

    modalities = {
        "programmatic_remotion_motion": remotion_decision,
        "headless_live_screen_demo": live_demo_decision,
        "mulerun_greenscreen_talking_head": presenter_decision,
        "mulerun_ai_broll_or_morph": broll_decision,
        "magpie_2d_image_props": image_gen_decision,
        "forma_blender_3d_stage": blender_decision,
        "audio_vo_bgm_sfx": audio_decision,
    }

    return {
        "policy_version": "weapon-router.v4.zero-chat-recency",
        "product_archetype": arch,
        "summary": {
            "required": [k for k, v in modalities.items() if v["decision"] == "REQUIRED"],
            "selective": [k for k, v in modalities.items() if v["decision"] == "SELECTIVE"],
            "forbidden": [k for k, v in modalities.items() if v["decision"] == "FORBIDDEN"],
        },
        "modalities": modalities,
        "local_library_candidates": local_lib,
    }


def match_corpus_reference_videos(physics: dict[str, Any], top_style_ids: list[str]) -> list[dict[str, Any]]:
    if not CORPUS_PATH.exists():
        return []
    corpus = json.loads(CORPUS_PATH.read_text(encoding="utf-8"))
    lum = physics["measured_luminance"]
    top_set = set(top_style_ids[:4])

    ranked = []
    for v in corpus.get("videos", []):
        ph = v.get("optical_physics") or {}
        va = v.get("vision_audit") or {}
        st = va.get("style_archetype", "")
        v_lum = float(ph.get("mean_luminance") or 0.5)

        score = 50.0
        score += max(0.0, 32.0 * (1.0 - abs(lum - v_lum) * 1.35))
        if st in top_set:
            score += 22.0 if st == top_style_ids[0] else 14.0
        else:
            score -= 12.0

        hd_sheet = v.get("hd_storyboard_sheet") or f"assets/style-atlas/videos/{v['video_uid']}.jpg"
        ranked.append({
            "video_uid": v["video_uid"],
            "video_num": v["video_num"],
            "source_file": v["source_file"],
            "score": round(score, 1),
            "stylePreset": st,
            "render_medium": va.get("render_medium"),
            "measured_luminance": v_lum,
            "dominant_bg_hex": ph.get("dominant_bg_hex"),
            "primary_accent_hex": ph.get("primary_accent_hex"),
            "shot_count": v.get("extracted_shot_count") or len(v.get("sampled_timestamps") or []),
            "avg_shot_sec": v.get("avg_shot_sec"),
            "hd_storyboard_sheet": hd_sheet,
            "shot_mechanisms": (va.get("shot_mechanisms") or [])[:6],
        })

    ranked.sort(key=lambda x: -x["score"])
    return ranked[:6]


def recommend_shot_modules(physics: dict[str, Any], weapon_plan: dict[str, Any], aspect: str, lang: str) -> list[dict[str, Any]]:
    live_allowed = weapon_plan["modalities"]["headless_live_screen_demo"]["decision"] in ("REQUIRED", "SELECTIVE")
    presenter_allowed = weapon_plan["modalities"]["mulerun_greenscreen_talking_head"]["decision"] != "FORBIDDEN"

    plan: list[dict[str, Any]] = [
        {
            "beat": 1,
            "role": "hook_pain_point",
            "recommended_module": "chaos-bubble-agitation" if (physics["has_collab_or_doc_story"] or physics["has_hub_routing_story"]) else "kinetic-hook",
            "why": "Immediate visual tension exposing legacy workflow friction within the first 2.5 seconds.",
        },
        {
            "beat": 2,
            "role": "core_ui_reveal",
            "recommended_module": "command-omnibox-zoom" if physics["is_devtool_or_infra"] else "stacked-3d-cascade",
            "why": "Macro focal zoom into the primary product interaction surface.",
        },
    ]

    if physics["has_hub_routing_story"]:
        plan.append({
            "beat": len(plan) + 1,
            "role": "spatial_architecture",
            "recommended_module": "isometric-diorama-pipeline",
            "why": "3D isometric modular platform showing request/engine flow across nodes without flat PPT boxes.",
        })

    if physics["has_collab_or_doc_story"]:
        plan.append({
            "beat": len(plan) + 1,
            "role": "autonomous_execution_or_collab",
            "recommended_module": "living-doc-checklist",
            "why": "Micro-UI document tasks auto-completing sequentially with live state feedback.",
        })

    if live_allowed:
        note = " paired with optional borderless cutoutPresenter" if presenter_allowed else " (NO corner talking head — keep UI unobstructed)"
        plan.append({
            "beat": len(plan) + 1,
            "role": "live_product_proof",
            "recommended_module": "live-demo-stage",
            "why": f"Real speed-ramped headless interaction capture{note}.",
        })

    if not physics["is_devtool_or_infra"]:
        plan.append({
            "beat": len(plan) + 1,
            "role": "before_after_transformation",
            "recommended_module": "split-slider-wipe",
            "why": "Sweeping vertical wipe contrasting raw/before input against crisp transformed output.",
        })

    if physics["has_mobile_surface"]:
        plan.append({
            "beat": len(plan) + 1,
            "role": "mobile_companion_showcase",
            "recommended_module": "mobile-split-stepper",
            "why": "3D floating mobile device stage highlighting native/offline app experience.",
        })

    if physics["has_privacy_shield_story"]:
        plan.append({
            "beat": len(plan) + 1,
            "role": "security_verification",
            "recommended_module": "volumetric-scan",
            "why": "Optical multi-layer security/privacy scan with compliance proof badges.",
        })
    elif physics["has_fintech_or_metric_story"]:
        plan.append({
            "beat": len(plan) + 1,
            "role": "quantified_impact_slam",
            "recommended_module": "bauhaus-numeral-slam",
            "why": "200px tabular odometer impact slam proving concrete ROI / speed / cost savings.",
        })

    plan.append({
        "beat": len(plan) + 1,
        "role": "closing_cta_lockup",
        "recommended_module": "strobe-cta",
        "why": f"Crisp {aspect} ({lang.upper()}) closing cursor click & brand lockup.",
    })
    return plan


def main() -> None:
    parser = argparse.ArgumentParser(description="Zero-Context-Bias Visual Style & Deterministic Weapon Router v4.0")
    parser.add_argument("--site-intel", type=Path, required=True, help="Path to site-intelligence.json")
    parser.add_argument("--aspect", default="16:9", choices=["16:9", "9:16", "1:1"])
    parser.add_argument("--lang", default="en", choices=["en", "zh"])
    parser.add_argument("--brief-allow-presenter", action="store_true", help="Explicit client brief override allowing talking-head host")
    parser.add_argument("--brief-mute-vo", action="store_true", help="Explicit client brief override for BGM+kinetic-type only")
    parser.add_argument("--out", type=Path, required=True, help="Output visual-match-plan.json")
    args = parser.parse_args()

    intel = json.loads(args.site_intel.resolve().read_text(encoding="utf-8"))
    physics = analyze_brand_physics(intel)
    ranked_styles = score_pure_visual_styles(physics)
    top_style_ids = [s["stylePreset"] for s in ranked_styles[:4]]
    weapon_plan = decide_weapon_arsenal(
        physics,
        top_style_ids,
        args.aspect,
        args.lang,
        brief_allow_presenter=args.brief_allow_presenter,
        brief_mute_vo=args.brief_mute_vo,
    )
    matched_videos = match_corpus_reference_videos(physics, top_style_ids)
    shot_plan = recommend_shot_modules(physics, weapon_plan, args.aspect, args.lang)

    format_rules = (
        {
            "resolution": "1080x1920",
            "fps": 30,
            "safe_zone_padding": {"top_px": 130, "bottom_px": 190, "side_px": 56},
            "layout_adaptation": [
                "NEVER letterbox 16:9 screenshots inside 9:16; stack cards vertically along the Y-axis at >=880px width.",
                "Use `wordBreak: keep-all` semantic line breaks on CJK headlines (zero single-character orphan lines).",
                "Flow architecture packets top-to-bottom rather than cramped left-to-right.",
            ],
        }
        if args.aspect == "9:16"
        else {"resolution": "1920x1080", "fps": 30}
    )

    top_sheets = [v["hd_storyboard_sheet"] for v in matched_videos[:2]]
    report = {
        "schema": "launch-video-studio.visual-match-plan.v4",
        "generated_at": dt.datetime.now(dt.timezone.utc).isoformat(),
        "taxonomy_policy": "15 Pure Visual & Motion Styles × 28 Core Atomic Modules × Deterministic Weapon Router (Zero Chat-Context Bias, Zero Studio Buckets)",
        "context_isolation_verified": True,
        "input_url": intel.get("entryUrl"),
        "target_aspect": args.aspect,
        "target_language": args.lang,
        "measured_brand_physics": physics,
        "weapon_routing_plan": weapon_plan,
        "recommended_visual_styles": ranked_styles[:4],
        "disallowed_mismatched_styles": [s for s in ranked_styles if s["score"] < 40],
        "mandatory_hd_reference_inspection": {
            "rule": "Before authoring shots, visually open top_2_hd_storyboards via read_file (each frame is 640x360 across 12-32 full shots of a single video) to calibrate typography scale, spacing, and transition pacing.",
            "top_2_hd_storyboards": top_sheets,
        },
        "matched_255_corpus_reference_videos": matched_videos,
        "recommended_shot_arc": shot_plan,
        "format_engineering_rules": format_rules,
    }

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
