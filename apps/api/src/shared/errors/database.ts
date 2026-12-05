// 2601: índice único; 2627: constraint UNIQUE ou chave primária.
const UNIQUE_VIOLATION_NUMBERS = [2601, 2627];

export function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'number' in error &&
    UNIQUE_VIOLATION_NUMBERS.includes(error.number as number)
  );
}
