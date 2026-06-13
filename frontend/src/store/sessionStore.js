import { create } from 'zustand'

const useSessionStore = create((set) => ({
  sessionId: localStorage.getItem('session_id') || null,
  questions: [],
  currentIndex: 0,
  answers: {},
  evaluations: [],

  setSessionId: (id) => {
    localStorage.setItem('session_id', id)
    set({ sessionId: id })
  },

  setQuestions: (qs) => set({ questions: qs }),

  setAnswer: (index, answer) =>
    set((state) => ({
      answers: { ...state.answers, [index]: answer }
    })),

  nextQuestion: () =>
    set((state) => ({ currentIndex: state.currentIndex + 1 })),

  setEvaluations: (evals) => set({ evaluations: evals }),

  reset: () => {
    localStorage.removeItem('session_id')
    set({ sessionId: null, questions: [], currentIndex: 0, answers: {}, evaluations: [] })
  },
}))

export default useSessionStore