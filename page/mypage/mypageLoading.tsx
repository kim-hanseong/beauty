import styles from "./mypageLoading.module.css";

const SECTION_ROWS = [
  {
    label: "내 루틴",
    rows: [
      { titleWidth: "38%", subWidth: "56%", hasValue: false },
      { titleWidth: "42%", subWidth: "48%", hasValue: true },
    ],
  },
  {
    label: "AI 평가",
    rows: [
      { titleWidth: "36%", subWidth: "64%", hasValue: false },
      { titleWidth: "32%", subWidth: "60%", hasValue: false },
    ],
  },
];

export default function MyPageLoading() {
  return (
    <div
      className={styles.wrapper}
      aria-busy="true"
      aria-label="마이페이지 로딩 중"
    >
      <main className={styles.app}>
        {/* 프로필 카드 + 통계 3칸 */}
        <section className={styles.card}>
          <div className={styles.pf}>
            <div className={`${styles.av} ${styles.skel}`} aria-hidden="true" />
            <div className={styles.pfMeta}>
              <div className={`${styles.skel} ${styles.nameBar}`} />
              <div className={`${styles.skel} ${styles.emailBar}`} />
              <div className={`${styles.skel} ${styles.badgeBar}`} />
            </div>
            <div className={`${styles.skel} ${styles.editBar}`} />
          </div>

          <div className={styles.statFoot}>
            <span className={styles.spinnerMint} aria-hidden="true" />
            <span>기록을 모아서 계산하고 있어요</span>
          </div>
        </section>

        {/* 내 루틴 / AI 평가 섹션 */}
        {SECTION_ROWS.map((section) => (
          <section key={section.label} className={styles.sectionBlock}>
            <div className={`${styles.skel} ${styles.sectionLabel}`} />
            <div className={styles.listCard}>
              {section.rows.map((row, idx) => (
                <div key={idx} className={styles.row}>
                  <div className={styles.rowText}>
                    <div
                      className={`${styles.skel} ${styles.rowTitle}`}
                      style={{ width: row.titleWidth }}
                    />
                    <div
                      className={`${styles.skel} ${styles.rowSub}`}
                      style={{ width: row.subWidth }}
                    />
                  </div>
                  <div className={styles.rowRight}>
                    {row.hasValue && (
                      <div className={`${styles.skel} ${styles.valuePill}`} />
                    )}
                    <div className={`${styles.skel} ${styles.chevBar}`} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}

        {/* 알림 · 화면 섹션 */}
        <section className={styles.sectionBlock}>
          <div className={`${styles.skel} ${styles.sectionLabel}`} />
          <div className={styles.listCard}>
            <div className={styles.row}>
              <div className={styles.rowText}>
                <div className={`${styles.skel} ${styles.rowTitleShort}`} />
                <div className={`${styles.skel} ${styles.rowSub}`} />
              </div>
              <div className={`${styles.skel} ${styles.switchPill}`} />
            </div>

            <div className={styles.row}>
              <div className={`${styles.skel} ${styles.rowTitleShort}`} />
              <div className={`${styles.skel} ${styles.selectBox}`} />
            </div>

            <div className={styles.themeRow}>
              <div className={`${styles.skel} ${styles.rowTitleShort}`} />
              <div className={styles.segGrid}>
                <div className={`${styles.skel} ${styles.segItem}`} />
                <div className={`${styles.skel} ${styles.segItem}`} />
                <div className={`${styles.skel} ${styles.segItem}`} />
              </div>
            </div>
          </div>
        </section>

        {/* 데이터 / 계정 하단 섹션 */}
        <section className={styles.sectionBlock}>
          <div className={`${styles.skel} ${styles.sectionLabel}`} />
          <div className={styles.listCard}>
            {["64%", "64%", "64%"].map((w, idx) => (
              <div key={idx} className={styles.row}>
                <div
                  className={`${styles.skel} ${styles.rowTitle}`}
                  style={{ width: w }}
                />
                <div className={`${styles.skel} ${styles.chevBar}`} />
              </div>
            ))}
          </div>
        </section>

        <section className={styles.sectionBlock}>
          <div className={`${styles.skel} ${styles.sectionLabelShort}`} />
          <div className={styles.listCard}>
            <div className={styles.row}>
              <div className={`${styles.skel} ${styles.rowTitleShort}`} />
            </div>
            <div className={styles.row}>
              <div className={styles.rowText}>
                <div className={`${styles.skel} ${styles.rowTitleShort}`} />
                <div className={`${styles.skel} ${styles.rowSub}`} />
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
