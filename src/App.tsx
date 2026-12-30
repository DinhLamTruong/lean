import { useState } from 'react'
import questionData from './data/questions.json'
import './App.css'

type OptionId = 'a' | 'b'
type QuizMode = 'ordered' | 'random'

interface AnswerOption {
  id: OptionId
  text: string
}

interface QuestionItem {
  key: string
  title: string
  options: AnswerOption[]
  correct: OptionId
}

interface QuizQuestion {
  id: number
  scenarioId: number
  scenario: string
  items: QuestionItem[]
}

const questions = questionData as QuizQuestion[]
const questionCount = questions.length
const setRanges = [
  { start: 1, end: 23 },
  { start: 24, end: 46 },
  { start: 47, end: 68 },
  { start: 69, end: 90 },
]

function createRandomSets() {
  const shuffled = [...questions]

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
  }

  return [
    shuffled.slice(0, 23),
    shuffled.slice(23, 46),
    shuffled.slice(46, 68),
    shuffled.slice(68, 90),
  ].map((set) => set.map((question) => question.id))
}

function getQuestionsForSet(mode: QuizMode, setNumber: number, randomSets: number[][]) {
  if (mode === 'random') {
    const setIds = randomSets[setNumber - 1] ?? []
    const questionsById = new Map(questions.map((question) => [question.id, question]))
    return setIds.flatMap((id) => {
      const question = questionsById.get(id)
      return question ? [question] : []
    })
  }

  const range = setRanges[setNumber - 1]
  return range ? questions.filter(({ id }) => id >= range.start && id <= range.end) : []
}

function getAnswerKey(questionId: number, itemKey: string) {
  return `${questionId}:${itemKey}`
}

function getOptionLabel(optionId: OptionId) {
  return optionId.toUpperCase()
}

function App() {
  const [mode, setMode] = useState<QuizMode>('ordered')
  const [randomSets, setRandomSets] = useState<number[][]>(createRandomSets)
  const [activeSet, setActiveSet] = useState<number | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, OptionId>>({})
  const [submitted, setSubmitted] = useState(false)
  const [completedSets, setCompletedSets] = useState<string[]>([])

  const currentQuestions =
    activeSet === null ? [] : getQuestionsForSet(mode, activeSet, randomSets)
  const currentQuestion = currentQuestions[currentIndex]
  const completedKey = activeSet === null ? '' : `${mode}-${activeSet}`
  const answeredCount = currentQuestion
    ? currentQuestion.items.filter((item) => answers[getAnswerKey(currentQuestion.id, item.key)])
        .length
    : 0
  const correctCount = currentQuestions.reduce(
    (total, question) =>
      total +
      question.items.filter(
        (item) => answers[getAnswerKey(question.id, item.key)] === item.correct,
      ).length,
    0,
  )
  const totalAnswers = currentQuestions.length * 4
  const wrongQuestions = currentQuestions.filter((question) =>
    question.items.some(
      (item) => answers[getAnswerKey(question.id, item.key)] !== item.correct,
    ),
  )
  const scorePercent = totalAnswers === 0 ? 0 : Math.round((correctCount / totalAnswers) * 100)

  function chooseMode(nextMode: QuizMode) {
    setMode(nextMode)
    setActiveSet(null)
  }

  function startSet(setNumber: number) {
    setActiveSet(setNumber)
    setCurrentIndex(0)
    setAnswers({})
    setSubmitted(false)
  }

  function chooseAnswer(questionId: number, itemKey: string, optionId: OptionId) {
    setAnswers((previous) => ({
      ...previous,
      [getAnswerKey(questionId, itemKey)]: optionId,
    }))
  }

  function submitSet() {
    setSubmitted(true)
    setCompletedSets((previous) =>
      previous.includes(completedKey) ? previous : [...previous, completedKey],
    )
  }

  function startNewRandomRound() {
    setRandomSets(createRandomSets())
    setCompletedSets((previous) => previous.filter((key) => key.startsWith('ordered-')))
  }

  function returnToSets() {
    setActiveSet(null)
    setSubmitted(false)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" type="button" onClick={returnToSets} aria-label="Về danh sách bộ đề">
          <span className="brand-mark">S</span>
          <span>
            <strong>SAIGON DRIVE</strong>
            <small>HỌC MÔ PHỎNG</small>
          </span>
        </button>
        <div className="topbar-meta">
          <span className="source-status"><span /> Tài liệu ôn tập</span>
          <span className="topbar-divider" />
          <span className="topbar-total">{questionCount} câu hỏi</span>
        </div>
      </header>

      {activeSet === null ? (
        <main className="dashboard">
          <section className="welcome-banner">
            <div className="welcome-copy">
              <span className="eyebrow"><span className="eyebrow-dot" /> HỌC TẬP CHỦ ĐỘNG</span>
              <h1>Vững tình huống,<br />chắc tay lái.</h1>
              <p>
                Luyện tập từng ý, hiểu rõ cách xử lý và theo dõi tiến độ của bạn qua từng bộ đề.
              </p>
              <div className="welcome-facts">
                <span><strong>90</strong> câu hỏi</span>
                <span><strong>360</strong> ý đánh giá</span>
                <span><strong>4</strong> bộ đề</span>
              </div>
            </div>
            <div className="road-art" aria-hidden="true">
              <div className="road-sun" />
              <div className="road-hill road-hill-back" />
              <div className="road-hill road-hill-front" />
              <div className="road-lane">
                <span />
                <span />
                <span />
              </div>
              <div className="road-car"><i /><b /></div>
            </div>
          </section>

          <section className="study-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">BẮT ĐẦU ÔN TẬP</span>
                <h2>Chọn cách học phù hợp</h2>
              </div>
              <span className="source-note">Theo tài liệu PDF · 90 câu</span>
            </div>

            <div className="mode-switch" role="tablist" aria-label="Chế độ học">
              <button
                className={mode === 'ordered' ? 'mode-option active' : 'mode-option'}
                type="button"
                role="tab"
                aria-selected={mode === 'ordered'}
                onClick={() => chooseMode('ordered')}
              >
                <span className="mode-icon">01</span>
                <span><strong>Theo thứ tự</strong><small>Giữ nguyên số câu trong tài liệu</small></span>
              </button>
              <button
                className={mode === 'random' ? 'mode-option active' : 'mode-option'}
                type="button"
                role="tab"
                aria-selected={mode === 'random'}
                onClick={() => chooseMode('random')}
              >
                <span className="mode-icon shuffle-icon">↗</span>
                <span><strong>Chia bộ ngẫu nhiên</strong><small>90 câu được xáo trộn, không lặp giữa 4 bộ</small></span>
              </button>
            </div>

            <div className="sets-heading">
              <div>
                <h3>{mode === 'ordered' ? 'Bộ đề theo số câu' : 'Lượt ngẫu nhiên của bạn'}</h3>
                <p>
                  {mode === 'ordered'
                    ? 'Các câu được chia cân bằng theo thứ tự gốc.'
                    : 'Mỗi câu chỉ xuất hiện ở một bộ trong lượt này.'}
                </p>
              </div>
              {mode === 'random' && (
                <button className="text-button" type="button" onClick={startNewRandomRound}>
                  <span aria-hidden="true">↻</span> Tạo lượt mới
                </button>
              )}
            </div>

            <div className="set-grid">
              {[1, 2, 3, 4].map((setNumber) => {
                const setQuestions = getQuestionsForSet(mode, setNumber, randomSets)
                const setKey = `${mode}-${setNumber}`
                const completed = completedSets.includes(setKey)
                const setRange = setRanges[setNumber - 1]
                const subtitle =
                  mode === 'ordered' && setRange
                    ? `Câu ${setRange.start}–${setRange.end}`
                    : `${setQuestions.length} câu · xáo trộn riêng`

                return (
                  <button
                    className={completed ? 'set-card completed' : 'set-card'}
                    key={setNumber}
                    type="button"
                    onClick={() => startSet(setNumber)}
                  >
                    <span className="set-card-top">
                      <span className="set-number">0{setNumber}</span>
                      {completed && <span className="completed-pill">ĐÃ HOÀN THÀNH</span>}
                    </span>
                    <strong>Bộ đề {setNumber}</strong>
                    <span className="set-subtitle">{subtitle}</span>
                    <span className="set-card-bottom">
                      <span>{setQuestions.length} câu hỏi</span>
                      <span className="arrow-circle" aria-hidden="true">↗</span>
                    </span>
                  </button>
                )
              })}
            </div>
            <p className="balance-note">
              <span className="info-mark">i</span>
              Tài liệu bạn gửi có 90 câu. Các bộ được chia lần lượt 23, 23, 22 và 22 câu.
            </p>
          </section>
        </main>
      ) : submitted ? (
        <main className="results-page">
          <div className="results-toolbar">
            <button className="back-button" type="button" onClick={returnToSets}>← Danh sách bộ đề</button>
            <span>BỘ ĐỀ {activeSet} <i /> KẾT QUẢ</span>
          </div>
          <section className="results-hero">
            <div className="result-medal" aria-hidden="true">{scorePercent >= 80 ? '✓' : '↗'}</div>
            <div className="result-summary">
              <span className="section-kicker">BẠN ĐÃ HOÀN THÀNH BỘ ĐỀ {activeSet}</span>
              <h1>{scorePercent >= 80 ? 'Làm tốt lắm!' : 'Cùng xem lại nhé!'}</h1>
              <p>Đáp án sai được tô đỏ, đáp án đúng được đánh dấu xanh để bạn dễ đối chiếu.</p>
            </div>
            <div className="result-score">
              <strong>{scorePercent}<small>%</small></strong>
              <span>TỈ LỆ CHÍNH XÁC</span>
            </div>
          </section>

          <div className="score-cards">
            <div className="score-card"><span className="score-icon green">✓</span><span><strong>{correctCount}</strong><small>Ý trả lời đúng</small></span></div>
            <div className="score-card"><span className="score-icon red">×</span><span><strong>{totalAnswers - correctCount}</strong><small>Ý cần ôn lại</small></span></div>
            <div className="score-card"><span className="score-icon gold">★</span><span><strong>{(correctCount * 0.25).toFixed(2)} / {currentQuestions.length}</strong><small>Điểm số · tối đa 0,25 điểm mỗi ý</small></span></div>
          </div>

          <section className="review-section">
            <div className="review-heading">
              <div>
                <span className="section-kicker">XEM LẠI BÀI LÀM</span>
                <h2>Câu trả lời cần ôn tập <span>{wrongQuestions.length}</span></h2>
              </div>
              <p>{wrongQuestions.length ? 'Chọn lại đáp án đúng và ghi nhớ cách xử lý.' : 'Bạn đã trả lời đúng tất cả các ý trong bộ đề này.'}</p>
            </div>

            {wrongQuestions.length ? (
              <div className="review-list">
                {wrongQuestions.map((question) => (
                  <article className="review-card" key={question.id}>
                    <div className="review-card-heading">
                      <span className="question-number">CÂU {question.id}</span>
                      <span className="scenario-label">Tình huống {question.scenarioId}</span>
                    </div>
                    <h3>{question.scenario}</h3>
                    <div className="review-items">
                      {question.items.map((item, itemIndex) => {
                        const answer = answers[getAnswerKey(question.id, item.key)]
                        const isWrong = answer !== item.correct
                        if (!isWrong) return null
                        return (
                          <div className="review-item" key={item.key}>
                            <div className="review-item-title">
                              <span>{String(itemIndex + 1).padStart(2, '0')}</span>{item.title}
                            </div>
                            <div className="review-options">
                              {item.options.map((option) => {
                                const isCorrect = option.id === item.correct
                                const isSelected = option.id === answer
                                const stateClass = isCorrect ? ' correct' : isSelected ? ' wrong' : ''
                                return (
                                  <div className={`review-option${stateClass}`} key={option.id}>
                                    <span className="option-letter">{getOptionLabel(option.id)}</span>
                                    <span>{option.text}</span>
                                    {isCorrect && <b>ĐÁP ÁN ĐÚNG</b>}
                                    {isSelected && !isCorrect && <b>BẠN ĐÃ CHỌN</b>}
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="all-correct">
                <span>✓</span>
                <div><strong>Xuất sắc!</strong><p>Không có câu trả lời sai trong bộ đề này.</p></div>
              </div>
            )}
          </section>

          <section className="answer-key-section">
            <div className="review-heading answer-key-heading">
              <div>
                <span className="section-kicker">ĐỐI CHIẾU CHI TIẾT</span>
                <h2>Bảng đáp án đúng</h2>
              </div>
              <p>Đáp án của bạn được đặt cạnh đáp án trong tài liệu.</p>
            </div>
            <div className="answer-table-wrap">
              <table className="answer-table">
                <thead>
                  <tr><th>Câu</th><th>Nội dung đánh giá</th><th>Bạn chọn</th><th>Đáp án đúng</th><th>Kết quả</th></tr>
                </thead>
                <tbody>
                  {currentQuestions.flatMap((question) =>
                    question.items.map((item) => {
                      const answer = answers[getAnswerKey(question.id, item.key)]
                      const correctOption = item.options.find((option) => option.id === item.correct)
                      const chosenOption = item.options.find((option) => option.id === answer)
                      const isCorrect = answer === item.correct
                      return (
                        <tr className={isCorrect ? '' : 'table-row-wrong'} key={getAnswerKey(question.id, item.key)}>
                          <td><strong>{question.id}</strong><span className="table-section">{item.key}</span></td>
                          <td>{item.title}</td>
                          <td>{chosenOption ? `${getOptionLabel(chosenOption.id)} · ${chosenOption.text}` : <span className="no-answer">Chưa trả lời</span>}</td>
                          <td><strong className="correct-answer">{getOptionLabel(item.correct)} · {correctOption?.text}</strong></td>
                          <td><span className={isCorrect ? 'table-status status-correct' : 'table-status status-wrong'}>{isCorrect ? 'Đúng' : 'Sai'}</span></td>
                        </tr>
                      )
                    }),
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <div className="results-footer">
            <button className="secondary-button" type="button" onClick={returnToSets}>Về danh sách bộ đề</button>
            {activeSet < 4 && <button className="primary-button" type="button" onClick={() => startSet(activeSet + 1)}>Làm bộ đề tiếp theo <span>→</span></button>}
          </div>
        </main>
      ) : (
        <main className="quiz-layout">
          <aside className="quiz-sidebar">
            <button className="back-button sidebar-back" type="button" onClick={returnToSets}>← Danh sách bộ đề</button>
            <div className="sidebar-set-title">
              <span className="section-kicker">ĐANG ÔN TẬP</span>
              <h2>Bộ đề {activeSet}</h2>
              <p>{mode === 'ordered' ? `Câu ${setRanges[activeSet - 1].start}–${setRanges[activeSet - 1].end}` : `${currentQuestions.length} câu ngẫu nhiên`}</p>
            </div>
            <div className="sidebar-progress">
              <div><span>Tiến độ bộ đề</span><strong>{Math.round(((currentIndex + 1) / currentQuestions.length) * 100)}%</strong></div>
              <div className="progress-track"><span style={{ width: `${((currentIndex + 1) / currentQuestions.length) * 100}%` }} /></div>
              <small>{currentIndex + 1} / {currentQuestions.length} câu</small>
            </div>
            <div className="question-nav-heading"><span>DANH SÁCH CÂU</span><small>{currentQuestions.length} câu</small></div>
            <div className="question-nav" aria-label="Chọn câu hỏi">
              {currentQuestions.map((question, index) => {
                const isAnswered = question.items.every((item) => answers[getAnswerKey(question.id, item.key)])
                const className = [
                  'question-nav-item',
                  index === currentIndex ? 'current' : '',
                  isAnswered ? 'answered' : '',
                ].filter(Boolean).join(' ')
                return (
                  <button
                    className={className}
                    key={question.id}
                    type="button"
                    aria-label={`Câu ${question.id}${isAnswered ? ', đã trả lời' : ''}`}
                    aria-current={index === currentIndex ? 'step' : undefined}
                    onClick={() => setCurrentIndex(index)}
                  >
                    {question.id}
                  </button>
                )
              })}
            </div>
            <div className="sidebar-bottom">
              <span className="answer-legend"><i /> Đã trả lời đủ 4 ý</span>
              <span className="answer-legend"><i className="legend-empty" /> Chưa hoàn thành</span>
              <button className="submit-button" type="button" onClick={submitSet}>Kết thúc bộ đề <span>→</span></button>
            </div>
          </aside>

          <section className="quiz-main">
            <div className="quiz-topline">
              <div className="breadcrumb"><span>Ôn tập</span><i>/</i><strong>Bộ đề {activeSet}</strong></div>
              <span className="question-position">CÂU {currentQuestion?.id} <i /> {currentQuestions.length} CÂU</span>
            </div>

            {currentQuestion && (
              <>
                <div className="question-intro">
                  <div>
                    <span className="section-kicker">TÌNH HUỐNG {currentQuestion.scenarioId}</span>
                    <h1>Câu hỏi {currentQuestion.id}</h1>
                  </div>
                  <span className="answer-count"><b>{answeredCount}</b> / 4 ý đã chọn</span>
                </div>
                <div className="question-progress"><span style={{ width: `${(answeredCount / 4) * 100}%` }} /></div>

                <article className="question-card">
                  <div className="scenario-panel">
                    <span className="panel-kicker">NỘI DUNG TÌNH HUỐNG</span>
                    <div className="scenario-illustration" aria-hidden="true">
                      <div className="scene-sun" />
                      <div className="scene-road"><i /><i /></div>
                      <div className="scene-car scene-car-one"><b /><i /></div>
                      <div className="scene-car scene-car-two"><b /><i /></div>
                      <span className="scene-marker">!</span>
                    </div>
                    <p className="scenario-description">{currentQuestion.scenario}</p>
                    <div className="scenario-hint">
                      <span>i</span>
                      <p>Đọc kỹ tình huống, sau đó chọn đáp án phù hợp nhất cho từng nội dung đánh giá.</p>
                    </div>
                    <div className="scenario-footer"><span>4 nội dung đánh giá</span><span>·</span><span>0,25 điểm / ý</span></div>
                  </div>

                  <div className="answers-panel">
                    <div className="answers-panel-heading">
                      <div><span className="panel-kicker">PHẦN TRẢ LỜI</span><h2>Chọn một đáp án</h2></div>
                      <span className="answer-total">{answeredCount} / 4</span>
                    </div>
                    <div className="answer-groups">
                      {currentQuestion.items.map((item, itemIndex) => {
                        const selectedAnswer = answers[getAnswerKey(currentQuestion.id, item.key)]
                        return (
                          <fieldset className="answer-group" key={item.key}>
                            <legend><span>{String(itemIndex + 1).padStart(2, '0')}</span>{item.title}</legend>
                            <div className="answer-options">
                              {item.options.map((option) => {
                                const selected = selectedAnswer === option.id
                                return (
                                  <button
                                    className={selected ? 'answer-option selected' : 'answer-option'}
                                    type="button"
                                    key={option.id}
                                    aria-pressed={selected}
                                    onClick={() => chooseAnswer(currentQuestion.id, item.key, option.id)}
                                  >
                                    <span className="option-letter">{getOptionLabel(option.id)}</span>
                                    <span className="option-copy">{option.text}</span>
                                    <span className="option-radio" />
                                  </button>
                                )
                              })}
                            </div>
                          </fieldset>
                        )
                      })}
                    </div>
                  </div>
                </article>

                <div className="quiz-footer">
                  <button
                    className="secondary-button"
                    type="button"
                    disabled={currentIndex === 0}
                    onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))}
                  >
                    <span>←</span> Câu trước
                  </button>
                  <span className="footer-progress">{currentIndex + 1} / {currentQuestions.length}</span>
                  {currentIndex < currentQuestions.length - 1 ? (
                    <button className="primary-button" type="button" onClick={() => setCurrentIndex((index) => index + 1)}>
                      Câu tiếp theo <span>→</span>
                    </button>
                  ) : (
                    <button className="primary-button" type="button" onClick={submitSet}>Nộp bài <span>→</span></button>
                  )}
                </div>
              </>
            )}
          </section>
        </main>
      )}
    </div>
  )
}

export default App
