export interface ISystemState {
  theme: 'dark' | 'light'
  setTheme: (theme: 'dark' | 'light') => void
  language: string
  setLanguage: (language: string) => void
}
