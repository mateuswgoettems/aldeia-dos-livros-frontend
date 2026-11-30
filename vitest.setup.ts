import '@testing-library/jest-dom'

// The auth routes resolve the API URL per call; tests mock fetch but still need a valid one.
process.env.NEXT_PUBLIC_GRAPHQL_URL ??= 'http://localhost:3000/graphql'
