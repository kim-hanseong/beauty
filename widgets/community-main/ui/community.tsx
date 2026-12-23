"use client";
import React, { useMemo, useRef, useState } from "react";
import styles from "./community.module.css";
import { MODAL_KEYS } from "@/shared/lib/modalkeys";
import { CommunityPostFormContent } from "./modal/communityPostModal/communityPost";
import { useModalStack } from "@/app/provider/modal-context";
import { useUser } from "@/entities/user/api/useUserQuery";

export interface UserProfile {
  skin: string;
  concerns: string[];
}

export interface CommunityPost {
  id: string;
  kind: "후기" | "질문" | "팁";
  category: string;
  productName: string;
  title: string;
  body: string;
  author: string;
  skin: string;
  concerns: string[];
  timeAgo: string;
  imageCount: number;
  hasAffiliateLink?: boolean;
  hasAiCta?: boolean;
  scoreChange?: {
    beforeLabel: string;
    beforeScore: number;
    afterLabel: string;
    afterScore: number;
    periodText: string;
  };
  likes: number;
  commentCount: number;
}

export interface CommentItem {
  id: string;
  author: string;
  skin: string;
  body: string;
  timeAgo: string;
}

const ME: UserProfile = {
  skin: "복합성",
  concerns: ["여드름", "피부결"],
};

const CATEGORIES = ["전체", "수분크림", "세럼", "선크림", "토너", "클렌저"];

const DUMMY_POSTS: CommunityPost[] = [
  {
    id: "post-1",
    kind: "후기",
    category: "수분크림",
    productName: "진정 수분 크림",
    title: "건조한 오후에 덜 당겨요",
    body: "아침 토너 다음에 얇게 발랐더니 오후 당김이 줄었어요. 처음 며칠은 약간 번들거렸지만 양을 줄이니 괜찮아졌어요.",
    author: "민트",
    skin: "복합성",
    concerns: ["여드름", "피부결"],
    timeAgo: "2일 전",
    imageCount: 3,
    hasAffiliateLink: true,
    scoreChange: {
      beforeLabel: "사용 전",
      beforeScore: 3.2,
      afterLabel: "사용 후",
      afterScore: 3.8,
      periodText: "사용 2주 · 기록 14일",
    },
    likes: 24,
    commentCount: 6,
  },
  {
    id: "post-2",
    kind: "질문",
    category: "수분크림",
    productName: "산뜻 젤 크림",
    title: "지성인데 괜찮을까요?",
    body: "모공이 막힐까 걱정돼요. 비슷한 분들은 어떻게 쓰시는지 궁금해요.",
    author: "라임",
    skin: "지성",
    concerns: ["여드름"],
    timeAgo: "3시간 전",
    imageCount: 1,
    hasAiCta: true,
    likes: 5,
    commentCount: 3,
  },
  {
    id: "post-3",
    kind: "팁",
    category: "선크림",
    productName: "저자극 선스틱",
    title: "덧바를 땐 스틱 타입이 편해요",
    body: "메이크업 위에 덧바를 때 밀림이 적어서 야외 활동 날에 챙겨요.",
    author: "보리",
    skin: "복합성",
    concerns: ["피부결"],
    timeAgo: "5일 전",
    imageCount: 2,
    likes: 18,
    commentCount: 2,
  },
  {
    id: "post-4",
    kind: "후기",
    category: "세럼",
    productName: "시카 앰플 세럼",
    title: "붉은기가 올라올 때 꺼내 써요",
    body: "저녁 보습 전에 한 번만 발라요. 자극 없이 순해서 계속 쓰는 중이에요.",
    author: "구름",
    skin: "건성",
    concerns: ["민감함"],
    timeAgo: "4일 전",
    imageCount: 2,
    scoreChange: {
      beforeLabel: "사용 전",
      beforeScore: 2.9,
      afterLabel: "사용 후",
      afterScore: 3.4,
      periodText: "사용 3주 · 기록 17일",
    },
    likes: 9,
    commentCount: 1,
  },
];

const INITIAL_COMMENTS: CommentItem[] = [
  {
    id: "c-1",
    author: "소금",
    skin: "복합성",
    body: "저도 비슷했어요. 양을 줄이니까 훨씬 나아졌어요.",
    timeAgo: "1일 전",
  },
  {
    id: "c-2",
    author: "라임",
    skin: "지성",
    body: "지성인데도 괜찮았나요? 마무리감이 궁금해요.",
    timeAgo: "1일 전",
  },
  {
    id: "c-3",
    author: "보리",
    skin: "복합성",
    body: "사진 보니 제형이 가벼워 보여요!",
    timeAgo: "오늘",
  },
];

function ProductIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5" y="8" width="14" height="12" rx="3" />
      <path d="M8 8V5h8v3" />
    </svg>
  );
}

function isSimilarUser(post: CommunityPost, me: UserProfile) {
  return (
    post.skin === me.skin ||
    post.concerns.some((concern) => me.concerns.includes(concern))
  );
}

export default function CommunityView() {
  const [posts] = useState<CommunityPost[]>(DUMMY_POSTS);
  const [selectedCategory, setSelectedCategory] = useState<string>("전체");
  const [similarOnly, setSimilarOnly] = useState<boolean>(true);
  const [authorFilter, setAuthorFilter] = useState<string | null>(null);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const { openModal, closeModal } = useModalStack();

  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});
  const [comments, setComments] = useState<CommentItem[]>(INITIAL_COMMENTS);
  const [commentInput, setCommentInput] = useState<string>("");

  const profileDialogRef = useRef<HTMLDialogElement | null>(null);
  const [activeAuthor, setActiveAuthor] = useState<string>("민트");

  const selectedPost = useMemo(
    () => posts.find((p) => p.id === selectedPostId) ?? null,
    [posts, selectedPostId],
  );

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchCat =
        selectedCategory === "전체" || post.category === selectedCategory;
      const matchSim = !similarOnly || isSimilarUser(post, ME);
      const matchAuthor = !authorFilter || post.author === authorFilter;
      return matchCat && matchSim && matchAuthor;
    });
  }, [posts, selectedCategory, similarOnly, authorFilter]);

  const openProfileModal = (authorName: string) => {
    setActiveAuthor(authorName);
    profileDialogRef.current?.showModal();
  };

  const handleToggleLike = (postId: string) => {
    setLikedMap((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const handleAddComment = () => {
    const trimmed = commentInput.trim();
    if (!trimmed) return;
    setComments((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        author: "나",
        skin: ME.skin,
        body: trimmed,
        timeAgo: "방금 전",
      },
    ]);
    setCommentInput("");
  };

  const {
    data,
    isLoading: profileLoad,
    isError: profileError,
    refetch,
  } = useUser();

  const handlePostModalClick = () => {
    openModal(MODAL_KEYS.COMMUNITY_POST_MODAL, <CommunityPostFormContent />);
  };

  const isLiked = selectedPost ? !!likedMap[selectedPost.id] : false;
  const currentLikeCount = selectedPost
    ? selectedPost.likes + (isLiked ? 1 : 0)
    : 0;

  return (
    <div className={styles.wrap}>
      <button onClick={handlePostModalClick}>gd</button>
      <main className={styles.app}>
        {!selectedPost ? (
          <section aria-label="커뮤니티 피드">
            <div className={styles.top}>
              <h1>커뮤니티</h1>
              <div className={styles.me}>{data?.concerns?.join(" · ")}</div>
            </div>

            <div className={styles.sim}>
              <div>
                <b>나와 비슷한 사람만 보기</b>
                <small>피부 타입과 고민이 겹치는 글만 모아 봐요</small>
              </div>
              <button
                type="button"
                className={styles.sw}
                role="switch"
                aria-checked={similarOnly}
                aria-label="나와 비슷한 사람만 보기"
                onClick={() => setSimilarOnly((prev) => !prev)}
              />
            </div>

            <div className={styles.ins}>
              <small>나와 비슷한 사용자 38명 · 최근 30일</small>
              <b>
                24명이 수분크림을 바꾸거나 더하는 동안 피부 점수가 평균 0.4점
                올랐어요
              </b>
              <p>
                함께 움직인 경향일 뿐 원인은 아니에요. 표본이 20명 이상일 때만
                보여 드려요.
              </p>
            </div>

            <div className={styles.tabs} role="tablist" aria-label="카테고리">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={styles.tab}
                  aria-pressed={selectedCategory === category}
                  onClick={() => {
                    setSelectedCategory(category);
                    setAuthorFilter(null);
                  }}
                >
                  {category}
                </button>
              ))}
            </div>

            {authorFilter && (
              <div className={styles.authorFilterBar}>
                <span>
                  <b>{authorFilter}</b> 님의 글만 보는 중
                </span>
                <button
                  type="button"
                  className={styles.authorFilterReset}
                  onClick={() => setAuthorFilter(null)}
                >
                  전체 보기
                </button>
              </div>
            )}

            <div>
              {filteredPosts.length > 0 ? (
                filteredPosts.map((post) => {
                  const similar = isSimilarUser(post, ME);
                  const liked = !!likedMap[post.id];
                  const likeCount = post.likes + (liked ? 1 : 0);

                  return (
                    <article
                      key={post.id}
                      className={styles.post}
                      tabIndex={0}
                      onClick={() => setSelectedPostId(post.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedPostId(post.id);
                        }
                      }}
                    >
                      <div className={styles.pr}>
                        <div className={styles.img} aria-label="제품 사진 영역">
                          <ProductIcon />
                          <i>{post.imageCount}장</i>
                        </div>
                        <div>
                          <span className={styles.kind}>{post.kind}</span>
                          <div className={styles.pn}>
                            {post.productName} · {post.category}
                          </div>
                          <h3>{post.title}</h3>
                        </div>
                      </div>

                      {(similar ||
                        post.scoreChange ||
                        post.hasAffiliateLink) && (
                        <div className={styles.row}>
                          {similar && (
                            <span className={`${styles.bd} ${styles.g}`}>
                              나와 비슷해요
                            </span>
                          )}
                          {post.scoreChange && (
                            <span className={`${styles.bd} ${styles.g}`}>
                              기록 연동
                            </span>
                          )}
                          {post.hasAffiliateLink && (
                            <span className={styles.bd}>제휴 링크 포함</span>
                          )}
                        </div>
                      )}

                      <div className={styles.meta}>
                        <button
                          type="button"
                          className={styles.who}
                          onClick={(e) => {
                            e.stopPropagation();
                            openProfileModal(post.author);
                          }}
                        >
                          <span className={styles.av}>{post.author[0]}</span>
                          {post.author}
                        </button>
                        <span>
                          {post.skin} · {post.timeAgo}
                        </span>
                        <span className={styles.r}>
                          {liked ? "♥" : "♡"} {likeCount} · 댓글{" "}
                          {post.commentCount}
                        </span>
                      </div>
                    </article>
                  );
                })
              ) : (
                <p className={styles.emptyFeed}>
                  조건에 맞는 글이 아직 없어요
                  <br />첫 글을 남겨 보세요
                </p>
              )}
            </div>
          </section>
        ) : (
          <section aria-label="게시글 상세">
            <div className={styles.top}>
              <button
                type="button"
                className={styles.ib}
                aria-label="목록으로"
                onClick={() => setSelectedPostId(null)}
              >
                ‹
              </button>
              <span className={styles.detailTitle}>{selectedPost.kind}</span>
              <button
                type="button"
                className={`${styles.ib} ${styles.moreBtn}`}
                aria-label="더보기"
              >
                ⋯
              </button>
            </div>

            <div
              className={`${styles.img} ${styles.hero}`}
              aria-label="제품 사진 영역"
            >
              <ProductIcon />
              <span className={styles.cnt}>1 / {selectedPost.imageCount}</span>
            </div>

            <div className={styles.dots}>
              {Array.from({ length: selectedPost.imageCount }).map((_, idx) => (
                <i key={idx} />
              ))}
            </div>

            <div className={styles.pbox}>
              <div>
                <b>{selectedPost.productName}</b>
                <small>
                  {selectedPost.category}
                  {selectedPost.hasAffiliateLink ? " · 제휴 링크 포함" : ""}
                </small>
              </div>
              <span className={`${styles.bd} ${styles.g}`}>제품 정보</span>
            </div>

            <div className={styles.ah}>
              <span className={styles.av}>{selectedPost.author[0]}</span>
              <button
                type="button"
                className={styles.who}
                onClick={() => openProfileModal(selectedPost.author)}
              >
                <b>{selectedPost.author}</b>
                <small>
                  {selectedPost.skin} · {selectedPost.concerns.join(", ")} ·{" "}
                  {selectedPost.timeAgo}
                </small>
              </button>
            </div>

            <div className={styles.dt}>
              <h2>{selectedPost.title}</h2>
              <p className={styles.t}>{selectedPost.body}</p>
            </div>

            {selectedPost.scoreChange && (
              <div className={styles.card}>
                <h4>
                  기록으로 본 변화{" "}
                  <small>{selectedPost.scoreChange.periodText}</small>
                </h4>
                <div className={styles.ba}>
                  <div>
                    <span>{selectedPost.scoreChange.beforeLabel}</span>
                    <span className={styles.tr}>
                      <i
                        style={{
                          width: `${
                            (selectedPost.scoreChange.beforeScore / 5) * 100
                          }%`,
                        }}
                      />
                    </span>
                    <b>{selectedPost.scoreChange.beforeScore}점</b>
                  </div>
                  <div className={styles.hi}>
                    <span>{selectedPost.scoreChange.afterLabel}</span>
                    <span className={styles.tr}>
                      <i
                        style={{
                          width: `${
                            (selectedPost.scoreChange.afterScore / 5) * 100
                          }%`,
                        }}
                      />
                    </span>
                    <b>{selectedPost.scoreChange.afterScore}점</b>
                  </div>
                </div>
                <p className={styles.fn}>
                  피부 점수 주간 평균 기준이에요. 함께 변한 경향일 뿐 이 제품의
                  효과를 보장하지는 않아요.
                </p>
              </div>
            )}

            <div className={styles.card}>
              <h4>
                나와 비슷한 사용자 <small>최근 30일</small>
              </h4>
              <p className={styles.fit}>
                비슷한 사용자 <b>23명</b> 중 <b>15명</b>이 이 제품을 쓰는 동안
                점수가 올랐어요.
              </p>
              <button type="button" className={styles.cta}>
                ✦ 이 제품, 나에게 맞을까? <i>플러스</i>
              </button>
            </div>

            <div className={styles.card}>
              <h4>
                댓글{" "}
                {selectedPost.commentCount +
                  (comments.length - INITIAL_COMMENTS.length)}
              </h4>
              {comments.map((c) => (
                <div key={c.id} className={styles.cm}>
                  <span className={styles.av}>{c.author[0]}</span>
                  <div>
                    <b>{c.author}</b>
                    <small>
                      {c.skin} · {c.timeAgo}
                    </small>
                    <p>{c.body}</p>
                    <div className={styles.a}>답글 · 도움이 돼요</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {!selectedPost ? (
        <>
          <button
            type="button"
            className={styles.fab}
            aria-label="글쓰기"
            onClick={() => {
              // 글쓰기 모달/화면 연결 자리
            }}
          >
            +
          </button>
          <nav className={styles.nav} aria-label="메인 메뉴">
            <div>
              <button type="button">오늘</button>
              <button type="button">캘린더</button>
              <button type="button">보관소</button>
              <button type="button" aria-current="page">
                커뮤니티
              </button>
              <button type="button">마이</button>
            </div>
          </nav>
        </>
      ) : (
        <div className={styles.cbar}>
          <div>
            <button
              type="button"
              aria-pressed={isLiked}
              onClick={() => handleToggleLike(selectedPost.id)}
            >
              {isLiked ? "♥" : "♡"} {currentLikeCount}
            </button>
            <input
              placeholder="댓글을 남겨 보세요"
              aria-label="댓글 입력"
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddComment();
              }}
            />
            <button
              type="button"
              className={styles.snd}
              onClick={handleAddComment}
            >
              등록
            </button>
          </div>
        </div>
      )}

      <dialog
        ref={profileDialogRef}
        className={styles.dialog}
        onClick={(e) => {
          if (e.target === profileDialogRef.current) {
            profileDialogRef.current?.close();
          }
        }}
      >
        <div className={styles.sh}>
          <div className={styles.grab} />
          <div className={styles.pf}>
            <div className={styles.av} aria-hidden="true">
              {activeAuthor[0]}
            </div>
            <div>
              <b>{activeAuthor}</b>
              <small>함께한 지 3개월 · 기록 42일</small>
            </div>
          </div>
          <div className={styles.chips}>
            <span className={`${styles.bd} ${styles.g}`}>복합성</span>
            <span className={styles.bd}>여드름</span>
            <span className={styles.bd}>피부결</span>
          </div>
          <div className={styles.st}>
            <div>
              <small>쓴 글</small>
              <b>8</b>
            </div>
            <div>
              <small>후기</small>
              <b>5</b>
            </div>
            <div>
              <small>도움이 돼요</small>
              <b>63</b>
            </div>
          </div>
          <p className={styles.sec}>쓰고 있는 제품 (공개한 것만)</p>
          <div className={styles.up}>
            <div className={styles.img} aria-hidden="true">
              <ProductIcon />
            </div>
            <div>
              <b>진정 수분 크림</b>
              <small>수분크림 · 2주째</small>
            </div>
          </div>
          <div className={styles.up}>
            <div className={styles.img} aria-hidden="true">
              <ProductIcon />
            </div>
            <div>
              <b>저자극 선스틱</b>
              <small>선크림 · 1개월째</small>
            </div>
          </div>
          <p className={styles.simn}>
            나와 피부 타입이 같고, 고민 1개가 겹쳐요
          </p>
          <button
            type="button"
            className={styles.go}
            onClick={() => {
              setAuthorFilter(activeAuthor);
              setSelectedPostId(null);
              profileDialogRef.current?.close();
            }}
          >
            이 사용자의 글 보기
          </button>
          <div className={styles.two}>
            <button type="button">신고</button>
            <button type="button" className={styles.dg}>
              차단
            </button>
          </div>
          <p className={styles.pn2}>피부 점수와 사진은 공개되지 않아요</p>
        </div>
      </dialog>
    </div>
  );
}
