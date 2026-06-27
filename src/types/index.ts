export interface Book {
  id: string
  title: string
  author: string
  isbn: string
  year: number
  genre: string[]
  description: string
  cover?: string
  availableCopies: number
  totalCopies: number
  rating: number
  pages: number
}

export interface User {
  id: string
  name: string
  email: string
  memberSince: string
  activeLoans: number
  totalLoans: number
  avatar?: string
}

export interface Loan {
  id: string
  bookId: string
  bookTitle: string
  bookAuthor: string
  bookCover?: string
  userId: string
  loanDate: string
  dueDate: string
  returnDate?: string
  status: 'active' | 'returned' | 'overdue'
}
