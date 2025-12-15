'use client';

import { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

type MealInfo = {
  date: string;
  lunch: string | null;
  dinner: string | null;
};

export default function MealDashboard() {
  const [meal, setMeal] = useState<MealInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 기준이 되는 오늘 날짜 (뒤로가기 기준)
  const [baseToday] = useState<Date>(() => new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [isTomorrowMode, setIsTomorrowMode] = useState(false);

  // 달력 모달 on/off
  const [calendarOpen, setCalendarOpen] = useState(false);

  const formatted = selectedDate.toISOString().split('T')[0];

  // 선택된 날짜의 급식 불러오기
  useEffect(() => {
    const fetchMeal = async () => {
      setLoading(true);
      setError(null);
      try {
        const yyyy = selectedDate.getFullYear();
        const mm = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const dd = String(selectedDate.getDate()).padStart(2, '0');
        const ymd = `${yyyy}${mm}${dd}`;

        const KEY = '93c658866713462aac409f5b02b569f7';
        const ATPT_OFCDC_SC_CODE = 'F10';
        const SD_SCHUL_CODE = '7380182';

        const url =
          `https://open.neis.go.kr/hub/mealServiceDietInfo` +
          `?KEY=${KEY}&Type=json&pIndex=1&pSize=10` +
          `&ATPT_OFCDC_SC_CODE=${ATPT_OFCDC_SC_CODE}` +
          `&SD_SCHUL_CODE=${SD_SCHUL_CODE}` +
          `&MLSV_YMD=${ymd}`;

        const res = await fetch(url);
        if (!res.ok) throw new Error(`급식 API 오류: ${res.status}`);
        const json = await res.json();

        const rows = json.mealServiceDietInfo?.[1]?.row as any[] | undefined;

        if (!rows || rows.length === 0) {
          setMeal({
            date: `${yyyy}-${mm}-${dd}`,
            lunch: null,
            dinner: null,
          });
        } else {
          let lunch: string | null = null;
          let dinner: string | null = null;

          rows.forEach((r) => {
            const mealType = r.MMEAL_SC_NM as string;
            const raw = (r.DDISH_NM as string).replace(/<br\s*\/?>/gi, '\n');
            if (mealType.includes('중식')) lunch = raw;
            if (mealType.includes('석식')) dinner = raw;
          });

          setMeal({
            date: `${yyyy}-${mm}-${dd}`,
            lunch,
            dinner,
          });
        }
      } catch (e: any) {
        setError(e.message ?? '급식 정보를 불러오지 못했습니다.');
      } finally {
        setLoading(false);
      }
    };

    fetchMeal();
  }, [selectedDate]);

  // 내일 급식
  const handleTomorrow = () => {
    const tmr = new Date(baseToday);
    tmr.setDate(tmr.getDate() + 1);
    setSelectedDate(tmr);
    setIsTomorrowMode(true);
  };

  // 오늘로 돌아가기
  const handleBackToToday = () => {
    setSelectedDate(new Date(baseToday));
    setIsTomorrowMode(false);
  };

  // 달력에서 날짜 선택
  const handleCalendarChange = (date: Date | null) => {
    if (!date) return;
    setSelectedDate(date);
    setIsTomorrowMode(false);
    setCalendarOpen(false);
  };

  const cardStyle: React.CSSProperties = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 22,
    padding: 24,
    boxShadow: '0 16px 40px rgba(15,23,42,0.2)',
    border: '1px solid rgba(148,163,184,0.3)',
    backdropFilter: 'blur(10px)',
    transition: 'transform 0.18s ease-out, box-shadow 0.18s ease-out',
  };

  const baseButton: React.CSSProperties = {
    padding: '12px 20px',
    borderRadius: 999,
    border: 'none',
    cursor: 'pointer',
    fontWeight: 700,
    fontSize: 14,
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    transition:
      'transform 0.15s ease-out, box-shadow 0.15s ease-out, background-color 0.15s ease-out, color 0.15s ease-out',
  };

  return (
    <>
      <style>
        {`
          body { margin: 0; }

          @keyframes softGradient {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }

          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(12px); }
            to { opacity: 1; transform: translateY(0); }
          }

          .page-bg {
            background: linear-gradient(135deg,#d9fce1,#e6f9e9,#d4f2e6);
            background-size: 200% 200%;
            animation: softGradient 26s ease-in-out infinite;
          }

          .card-hover:hover {
            transform: translateY(-4px);
            box-shadow: 0 22px 46px rgba(15,23,42,0.25);
          }

          .primary-btn:hover {
            transform: translateY(-1px);
            background-color: #16a34a !important;
            box-shadow: 0 12px 30px rgba(22,163,74,0.55);
          }

          .ghost-btn:hover {
            transform: translateY(-1px);
            background-color: rgba(15,118,110,0.08) !important;
            box-shadow: 0 10px 26px rgba(15,23,42,0.25);
          }

          .calendar-btn:hover {
            transform: translateY(-1px);
            box-shadow: 0 10px 26px rgba(15,23,42,0.3);
          }

          .floating-panel {
            animation: fadeUp 0.35s ease-out forwards;
          }

          /* 달력 모달용 오버레이 */
          .calendar-overlay {
            position: fixed;
            inset: 0;
            background-color: rgba(15,23,42,0.4);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 2000;
          }

          .calendar-modal {
            background-color: #f9fafb;
            border-radius: 24px;
            padding: 20px;
            box-shadow: 0 24px 60px rgba(15,23,42,0.7);
            animation: fadeUp 0.25s ease-out;
          }

          .react-datepicker {
            border-radius: 16px !important;
            border: none !important;
            box-shadow: none !important;
            font-size: 14px;
          }
          .react-datepicker__header {
            background-color: #bbf7d0 !important;
            border-bottom: 1px solid rgba(148,163,184,0.6) !important;
          }
          .react-datepicker__day--selected,
          .react-datepicker__day--keyboard-selected {
            background-color: #22c55e !important;
          }
        `}
      </style>

      <div
        className="page-bg"
        style={{
          height: '100vh',
          width: '100vw',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          fontFamily:
            '"Pretendard", "Noto Sans KR", system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
          color: '#0f172a',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* 헤더 */}
        <div
          style={{
            padding: '22px 40px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: 20,
                backgroundColor: 'rgba(34,197,94,0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              <img
                src="/frog.png"
                alt="개구리"
                style={{ width: 44, height: 44, objectFit: 'contain' }}
              />
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 600, color: '#4b5563' }}>
                Gwangju · School Meal Dashboard
              </div>
              <div style={{ fontSize: 30, fontWeight: 800, color: '#052e16' }}>
                개굴개굴 급식 알리미
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right', fontSize: 15, color: '#4b5563' }}>
            <div>현재 보고 있는 날짜</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#052e16' }}>
              {formatted}
              {isTomorrowMode ? ' · 내일 기준' : ''}
            </div>
          </div>
        </div>

        {/* 메인 레이아웃 */}
        <div
          style={{
            flex: 1,
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 2.1fr) minmax(0, 1.1fr)',
            padding: '10px 40px 40px',
            gap: 22,
          }}
        >
          {/* 왼쪽: 중식 / 석식 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* 중식 */}
            <div className="card-hover" style={cardStyle}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 999,
                      backgroundColor: '#bbf7d0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: 18,
                      color: '#166534',
                    }}
                  >
                    중
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 750, color: '#052e16' }}>
                    {isTomorrowMode ? '내일 중식' : '해당 날짜 중식'}
                  </div>
                </div>
              </div>
              <div
                style={{
                  flex: 1,
                  fontSize: 18,
                  whiteSpace: 'pre-line',
                  lineHeight: 1.7,
                  color: '#111827',
                }}
              >
                {loading && '급식 정보를 불러오는 중입니다...'}
                {error && `오류: ${error}`}
                {!loading && !error && meal?.lunch && meal.lunch}
                {!loading && !error && meal && !meal.lunch && '중식 정보가 없습니다.'}
              </div>
            </div>

            {/* 석식 */}
            <div className="card-hover" style={cardStyle}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 999,
                      backgroundColor: '#a5f3fc',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: 18,
                      color: '#075985',
                    }}
                  >
                    석
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 750, color: '#052e16' }}>
                    {isTomorrowMode ? '내일 석식' : '해당 날짜 석식'}
                  </div>
                </div>
              </div>
              <div
                style={{
                  flex: 1,
                  fontSize: 18,
                  whiteSpace: 'pre-line',
                  lineHeight: 1.7,
                  color: '#111827',
                }}
              >
                {loading && '급식 정보를 불러오는 중입니다...'}
                {error && `오류: ${error}`}
                {!loading && !error && meal?.dinner && meal.dinner}
                {!loading && !error && meal && !meal.dinner && '석식 정보가 없습니다.'}
              </div>
            </div>
          </div>

          {/* 오른쪽: 사용 설명 + 큰 개구리 */}
          <div
            className="card-hover"
            style={{
              ...cardStyle,
              animation: 'fadeUp 0.35s ease-out',
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 999,
                  backgroundColor: '#dcfce7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 16,
                  color: '#15803d',
                }}
              >
                ?
              </div>
              <div style={{ fontSize: 20, fontWeight: 750, color: '#052e16' }}>사용 설명</div>
            </div>
            <div style={{ fontSize: 16, color: '#4b5563', lineHeight: 1.8 }}>
              • 기본 화면에는 오늘 날짜의 중식과 석식이 표시됩니다.
              <br />
              • 오른쪽 하단 초록 버튼을 눌러 달력을 열고, 원하는 연·월·일을 클릭하면 그 날의
              급식이 표시됩니다.
              <br />
              • “내일 급식” 버튼은 오늘을 기준으로 다음 날의 급식을 보여 줍니다.
              <br />
              • “오늘로 돌아가기” 버튼을 누르면 다시 오늘 급식 화면으로 돌아옵니다.
              <br />
              • 주말·방학·급식 미실시일에는 급식 정보가 없을 수 있습니다.
            </div>

            {/* 남는 공간: 큰 개구리 이미지 */}
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <img
                src="/frog.png"
                alt="개굴개굴 캐릭터"
                style={{
                  width: '70%',
                  maxWidth: 260,
                  height: 'auto',
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 18px 28px rgba(15,23,42,0.25))',
                }}
              />
            </div>
          </div>
        </div>

        {/* 오른쪽 하단: 달력 열기 + 내일 + 오늘 */}
        <div
          className="floating-panel"
          style={{
            position: 'absolute',
            right: 28,
            bottom: 26,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 16px',
            borderRadius: 999,
            backgroundColor: 'rgba(15,23,42,0.95)',
            color: 'white',
            boxShadow: '0 22px 50px rgba(15,23,42,0.7)',
          }}
        >
          <button
            className="calendar-btn"
            onClick={() => setCalendarOpen(true)}
            style={{
              ...baseButton,
              backgroundColor: '#22c55e',
              color: '#022c22',
              boxShadow: '0 12px 30px rgba(34,197,94,0.6)',
            }}
          >
            📅 날짜 선택
          </button>

          <button
            className="primary-btn"
            onClick={handleTomorrow}
            style={{
              ...baseButton,
              backgroundColor: '#4ade80',
              color: '#022c22',
            }}
          >
            내일 급식
          </button>

          <button
            className="ghost-btn"
            onClick={handleBackToToday}
            style={{
              ...baseButton,
              backgroundColor: 'transparent',
              color: '#e5e7eb',
              border: '1px solid rgba(148,163,184,0.7)',
            }}
          >
            오늘로 돌아가기
          </button>
        </div>

        {/* 중앙 달력 모달 */}
        {calendarOpen && (
          <div className="calendar-overlay" onClick={() => setCalendarOpen(false)}>
            <div
              className="calendar-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ marginBottom: 12, fontSize: 18, fontWeight: 700, color: '#052e16' }}>
                날짜 선택
              </div>
              <DatePicker
                inline
                selected={selectedDate}
                onChange={handleCalendarChange}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
