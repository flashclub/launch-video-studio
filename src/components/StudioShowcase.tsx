"use client";

import React, { useMemo, useState } from "react";
import type { ShowcaseProject, StudioOverviewData, StyleAtlasVideo } from "@/lib/studio-data";

const PAGE_SIZE = 16;

export function StudioShowcase({ data }: { data: StudioOverviewData }) {
  const [selectedId, setSelectedId] = useState<string>(data.projects[0]?.id ?? "");
  const [styleFilter, setStyleFilter] = useState<string>("all");
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [activeStoryboard, setActiveStoryboard] = useState<StyleAtlasVideo | null>(null);

  const activeProject: ShowcaseProject | undefined = useMemo(
    () => data.projects.find((p) => p.id === selectedId) ?? data.projects[0],
    [data.projects, selectedId]
  );

  const styleCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const v of data.atlasVideos) {
      m.set(v.styleArchetype, (m.get(v.styleArchetype) ?? 0) + 1);
    }
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
  }, [data.atlasVideos]);

  const filteredAtlas = useMemo(() => {
    if (styleFilter === "all") return data.atlasVideos;
    return data.atlasVideos.filter((v) => v.styleArchetype === styleFilter);
  }, [data.atlasVideos, styleFilter]);

  const visibleAtlas = useMemo(
    () => filteredAtlas.slice(0, visibleCount),
    [filteredAtlas, visibleCount]
  );

  return (
    <>
      <header className="topbar">
        <div className="shell topbar-inner">
          <div className="brand">
            <span className="brand-mark">LV</span>
            <span>Launch Video Studio</span>
            <span className="badge emerald">Antigravity Native · Open Source</span>
          </div>
          <nav className="nav-links">
            <a href="#quickstart">一句话生片</a>
            <a href="#showcases">标杆案例 ({data.stats.projectCount})</a>
            <a href="#atlas">255 视频纯视觉图谱</a>
            <a href="#weapons">确定性武器库</a>
          </nav>
        </div>
      </header>

      <main className="shell">
        <section className="hero">
          <div>
            <div className="hero-eyebrow">
              <span className="badge indigo">
                Remotion 4 · {data.stats.totalAtlasVideos} HD Storyboards · {data.stats.pureStyleCount} Pure Visual Styles
              </span>
            </div>
            <h1>
              在 Antigravity 里丢一个链接<br />
              <span>确定性产出产品宣传大片</span>
            </h1>
            <p className="hero-sub">
              拒绝千篇一律的套壳模板与上下文惯性。自动隔离采集目标仓库/网站真实 DOM 光学数据与源码资产，
              在 {data.stats.totalAtlasVideos} 部高清单视频分镜图谱（{data.stats.totalExtractedShots.toLocaleString()} 帧 640×360 镜头）中客观匹配纯视觉风格、门禁路由武器、合成 F0 锁频旁白与侧链混音，并通过五重自动化 + 逐帧视觉 QA 交付成片。
            </p>

            <div id="quickstart" className="prompt-card">
              <div className="prompt-title">在 Antigravity 打开本仓库后直接发送：</div>
              <code>竖版 中文 https://github.com/yang0/handraw-style</code>
              <code>给 https://github.com/paipiange/desktopdance 做个中文竖版视频</code>
              <code>Make a 45s 16:9 English launch video for https://example.com</code>
            </div>

            <div className="stats-row">
              <div className="stat-card">
                <div className="stat-val">{data.stats.totalAtlasVideos}</div>
                <div className="stat-label">高清单视频分镜表</div>
              </div>
              <div className="stat-card">
                <div className="stat-val">{data.stats.totalExtractedShots.toLocaleString()}</div>
                <div className="stat-label">640×360 实测镜头</div>
              </div>
              <div className="stat-card">
                <div className="stat-val">{data.stats.pureStyleCount}</div>
                <div className="stat-label">纯视觉动效风格系</div>
              </div>
              <div className="stat-card">
                <div className="stat-val">{data.stats.weaponCount}</div>
                <div className="stat-label">门禁受控生产武器</div>
              </div>
            </div>
          </div>

          {activeProject && (
            <div className="cinema-frame">
              <div className="cinema-rail">
                {data.projects.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    className={`pill-btn ${activeProject.id === proj.id ? "active" : ""}`}
                    onClick={() => setSelectedId(proj.id)}
                  >
                    {proj.id} · {proj.durationSec}s
                  </button>
                ))}
              </div>

              <div className="video-box">
                {activeProject.hasRenderedMp4 && activeProject.mediaUrl ? (
                  <video
                    key={activeProject.mediaUrl}
                    src={activeProject.mediaUrl}
                    poster={activeProject.coverUrl ?? undefined}
                    controls
                    playsInline
                    preload="metadata"
                  />
                ) : (
                  <div className="render-placeholder">
                    <div className="badge indigo">本地按需渲染（out/ 默认不进 Git）</div>
                    <h3>{activeProject.name}</h3>
                    <p>运行下方一行命令即可在本机渲染 1080×1920 成片与封面：</p>
                    <code>{activeProject.renderCmd}</code>
                  </div>
                )}
              </div>

              <div className="cinema-meta">
                <span>
                  <strong>{activeProject.pureStyle}</strong> · {activeProject.resolution}
                  {activeProject.sizeMB > 0 ? ` · ${activeProject.sizeMB} MB` : ""}
                </span>
                <a href={activeProject.productUrl} target="_blank" rel="noreferrer">
                  {activeProject.productUrl.replace(/^https?:\/\//, "")} ↗
                </a>
              </div>
            </div>
          )}
        </section>

        <section id="showcases" className="section">
          <div className="section-head">
            <span className="badge emerald">FLAGSHIP SHOWCASES</span>
            <h2>内置 3 大真实开源项目与 Web 应用标杆案例</h2>
            <p>完整保留源码级动效组件（remotion/projects/）、视觉武器匹配报告（projects/）与官方真实素材（public/）。</p>
          </div>

          <div className="grid-3">
            {data.projects.map((proj) => (
              <article key={proj.id} className="card">
                <div className="card-top">
                  <span className="swatch-dot" style={{ background: proj.accentHex }} />
                  <span className="mono-tag">{proj.pureStyle}</span>
                </div>
                <h3>{proj.name}</h3>
                <p className="card-desc">{proj.tagline}</p>
                <div className="chip-wrap">
                  {proj.highlights.map((h) => (
                    <span key={h} className="chip">
                      ✦ {h}
                    </span>
                  ))}
                </div>
                <div className="cmd-box">
                  <code>{proj.renderCmd}</code>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="atlas" className="section">
          <div className="section-head">
            <span className="badge indigo">PURE-STYLE VISUAL ATLAS</span>
            <h2>255 部高清单视频分镜图谱（每片独立 12–32 帧 · 单帧 640×360）</h2>
            <p>100% 按纯视觉材质、光学亮暗极性与镜头物理分类，点击任意卡片可放大检视完整单视频高清分镜表。</p>
          </div>

          <div className="filter-bar">
            <button
              type="button"
              className={`pill-btn ${styleFilter === "all" ? "active" : ""}`}
              onClick={() => {
                setStyleFilter("all");
                setVisibleCount(PAGE_SIZE);
              }}
            >
              全部纯视觉风格 ({data.atlasVideos.length})
            </button>
            {styleCounts.map(([st, cnt]) => (
              <button
                key={st}
                type="button"
                className={`pill-btn ${styleFilter === st ? "active" : ""}`}
                onClick={() => {
                  setStyleFilter(st);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                {st} ({cnt})
              </button>
            ))}
          </div>

          <div className="atlas-grid">
            {visibleAtlas.map((v) => (
              <button
                key={v.videoUid}
                type="button"
                className="atlas-card"
                onClick={() => setActiveStoryboard(v)}
              >
                <div className="atlas-thumb">
                  <img src={v.storyboardUrl} alt={v.videoUid} loading="lazy" />
                </div>
                <div className="atlas-meta">
                  <div className="atlas-row">
                    <strong>{v.videoUid}</strong>
                    <span>{v.extractedShotCount} 帧 · {Math.round(v.durationSec)}s</span>
                  </div>
                  <div className="atlas-row">
                    <span className="mono-tag">{v.styleArchetype}</span>
                    <span className="swatches">
                      <i style={{ background: v.dominantBgHex }} title={`BG ${v.dominantBgHex}`} />
                      <i style={{ background: v.primaryAccentHex }} title={`Accent ${v.primaryAccentHex}`} />
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {visibleCount < filteredAtlas.length && (
            <div style={{ textAlign: "center", marginTop: 24 }}>
              <button
                type="button"
                className="btn"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              >
                加载更多高清分镜表（已显示 {visibleCount} / {filteredAtlas.length}）
              </button>
            </div>
          )}
        </section>

        <section id="weapons" className="section">
          <div className="section-head">
            <span className="badge emerald">DETERMINISTIC WEAPON ROUTER</span>
            <h2>由目标产品光学与交互特征自动决定的武器库</h2>
            <p>所有模态武器由 scripts/recommend_visual_plan.py 严格判定 REQUIRED / SELECTIVE / FORBIDDEN，并由 qa_video.py 强制校验。</p>
          </div>
          <div className="grid-3">
            {data.weapons.map((w) => (
              <article key={w.key} className="card">
                <div className="mono-tag">{w.category}</div>
                <h3 style={{ marginTop: 8 }}>{w.key}</h3>
                <div style={{ fontSize: 12, color: "var(--accent)", marginBottom: 10 }}>{w.provider}</div>
                <p className="card-desc">{w.useFor}</p>
                <div className="highlight-note">✦ {w.highlight}</div>
              </article>
            ))}
          </div>
        </section>
      </main>

      {activeStoryboard && (
        <div className="modal-backdrop" onClick={() => setActiveStoryboard(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <strong>{activeStoryboard.videoUid}</strong> · {activeStoryboard.styleArchetype} ·{" "}
                {activeStoryboard.extractedShotCount} 帧 (640×360/帧)
              </div>
              <button type="button" className="btn" onClick={() => setActiveStoryboard(null)}>
                关闭 ✕
              </button>
            </div>
            <div className="modal-body">
              <img src={activeStoryboard.storyboardUrl} alt={activeStoryboard.videoUid} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
